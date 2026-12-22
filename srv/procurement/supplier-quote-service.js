/**
 * CAP service handler for SupplierQuoteService.
 * Enforces active RFQ invitations, submission deadlines, duplicate prevention, and strict isolation.
 */

const cds = require('@sap/cds');
const { requireAuthenticatedUser, assertSupplierOwnership } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwForbidden, throwNotFound } = require('../lib/errors');
const {
  assertValidQuoteTransition,
  assertQuoteEligibleForSubmission,
  calculateQuoteTotals
} = require('../lib/quote-po-rules');

module.exports = class SupplierQuoteService extends cds.ApplicationService {
  init() {
    const { SupplierQuotes, SupplierQuoteItems } = this.entities;

    const loadOwnerSubjectId = async (supplierId) => {
      const supplier = await SELECT.one.from('smartprocure.Suppliers').where({ ID: supplierId });
      if (!supplier) return null;
      const user = await SELECT.one.from('smartprocure.Users').where({ ID: supplier.user_ID });
      return user?.externalSubjectId || null;
    };

    this.before('CREATE', SupplierQuotes, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      if (!data.rfq_ID || !data.supplier_ID) {
        return throwBadRequest(req, 'rfq_ID and supplier_ID are required.');
      }

      const ownerSubjectId = await loadOwnerSubjectId(data.supplier_ID);
      assertSupplierOwnership(req, ownerSubjectId);

      const rfq = await SELECT.one.from('smartprocure.RFQs').where({ ID: data.rfq_ID });
      const invitation = await SELECT.one
        .from('smartprocure.RFQSuppliers')
        .where({ rfq_ID: data.rfq_ID, supplier_ID: data.supplier_ID });
      const existing = await SELECT.from(SupplierQuotes).where({
        rfq_ID: data.rfq_ID,
        supplier_ID: data.supplier_ID
      });

      assertQuoteEligibleForSubmission(rfq, invitation, existing, new Date(), req);

      data.status = 'Draft';
      if (Array.isArray(data.items) && data.items.length > 0) {
        const computed = calculateQuoteTotals(data.items, req);
        data.items = computed.items;
        data.totalQuotedAmount = computed.totalQuotedAmount;
      } else {
        data.totalQuotedAmount = 0;
      }
    });

    this.before('UPDATE', SupplierQuotes, async (req) => {
      requireAuthenticatedUser(req);
      if (req.data.status !== undefined || req.data.totalQuotedAmount !== undefined) {
        return throwForbidden(req, 'Direct updates to status or totalQuotedAmount are forbidden. Use submitQuote.');
      }

      const quoteId = req.data.ID || req.params?.[0]?.ID;
      if (quoteId) {
        const existing = await SELECT.one.from(SupplierQuotes).where({ ID: quoteId });
        if (!existing) return throwNotFound(req, `SupplierQuote ${quoteId} was not found.`);
        if (existing.status !== 'Draft') {
          return throwBadRequest(req, `Cannot edit quote in status "${existing.status}".`, 'QUOTE_LOCKED');
        }
      }
    });

    this.on('submitQuote', async (req) => {
      requireAuthenticatedUser(req);
      const { quoteId } = req.data;
      if (!quoteId) return throwBadRequest(req, 'quoteId is required.');

      const quote = await SELECT.one.from(SupplierQuotes).where({ ID: quoteId });
      if (!quote) return throwNotFound(req, `SupplierQuote ${quoteId} was not found.`);

      const ownerSubjectId = await loadOwnerSubjectId(quote.supplier_ID);
      assertSupplierOwnership(req, ownerSubjectId);
      assertValidQuoteTransition(quote.status, 'Submitted', req);

      const rfq = await SELECT.one.from('smartprocure.RFQs').where({ ID: quote.rfq_ID });
      const invitation = await SELECT.one
        .from('smartprocure.RFQSuppliers')
        .where({ rfq_ID: quote.rfq_ID, supplier_ID: quote.supplier_ID });
      const existing = await SELECT.from(SupplierQuotes).where({
        rfq_ID: quote.rfq_ID,
        supplier_ID: quote.supplier_ID
      });

      assertQuoteEligibleForSubmission(rfq, invitation, existing, new Date(), req);

      const items = await SELECT.from(SupplierQuoteItems).where({ supplierQuote_ID: quoteId });
      const { totalQuotedAmount, items: computedItems } = calculateQuoteTotals(items, req);

      for (const item of computedItems) {
        await UPDATE(SupplierQuoteItems).set({ lineTotal: item.lineTotal }).where({ ID: item.ID });
      }

      const submittedAt = new Date().toISOString();
      await UPDATE(SupplierQuotes)
        .set({ status: 'Submitted', submittedAt, totalQuotedAmount })
        .where({ ID: quoteId });

      await UPDATE('smartprocure.RFQSuppliers')
        .set({ invitationStatus: 'Quoted' })
        .where({ rfq_ID: quote.rfq_ID, supplier_ID: quote.supplier_ID });

      await recordAuditLog({
        req,
        action: 'SUPPLIER_QUOTE_SUBMITTED',
        entityType: 'SupplierQuotes',
        entityId: quoteId,
        oldValues: { status: quote.status },
        newValues: { status: 'Submitted', totalQuotedAmount, submittedAt }
      });

      return SELECT.one.from(SupplierQuotes).where({ ID: quoteId });
    });

    this.on('withdrawQuote', async (req) => {
      requireAuthenticatedUser(req);
      const { quoteId, reason } = req.data;
      if (!quoteId) return throwBadRequest(req, 'quoteId is required.');

      const quote = await SELECT.one.from(SupplierQuotes).where({ ID: quoteId });
      if (!quote) return throwNotFound(req, `SupplierQuote ${quoteId} was not found.`);

      const ownerSubjectId = await loadOwnerSubjectId(quote.supplier_ID);
      assertSupplierOwnership(req, ownerSubjectId);
      assertValidQuoteTransition(quote.status, 'Withdrawn', req);

      await UPDATE(SupplierQuotes).set({ status: 'Withdrawn' }).where({ ID: quoteId });

      await recordAuditLog({
        req,
        action: 'SUPPLIER_QUOTE_WITHDRAWN',
        entityType: 'SupplierQuotes',
        entityId: quoteId,
        oldValues: { status: quote.status },
        newValues: { status: 'Withdrawn', reason: reason || null }
      });

      return SELECT.one.from(SupplierQuotes).where({ ID: quoteId });
    });

    return super.init();
  }
};

