/**
 * CAP service handler for RFQService.
 * Enforces PR->RFQ creation rules, Approved-only supplier invitations, and competitor isolation.
 */

const { randomUUID } = require('crypto');
const cds = require('@sap/cds');
const { requireAuthenticatedUser, hasRole, APP_ROLES } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwForbidden, throwNotFound } = require('../lib/errors');
const {
  assertValidPRTransition,
  assertValidRFQTransition,
  assertFutureTimestamp,
  assertPRReadyForRFQ,
  assertSupplierEligibleForRFQ,
  buildRFQItemsFromPRItems,
  sanitizeRFQForSupplier
} = require('../lib/procurement-rules');
const { buildQuoteComparison, assertValidQuoteTransition } = require('../lib/quote-po-rules');

module.exports = class RFQService extends cds.ApplicationService {
  init() {
    const { RFQs, RFQItems, RFQSuppliers } = this.entities;

    // Extra defense-in-depth: block Supplier access to competitor expansions or fields.
    this.after('READ', RFQs, (results, req) => {
      if (!hasRole(req.user, APP_ROLES.SUPPLIER) || hasRole(req.user, APP_ROLES.ADMINISTRATOR)) {
        return;
      }
      if (Array.isArray(results)) {
        for (let i = 0; i < results.length; i += 1) {
          results[i] = sanitizeRFQForSupplier(results[i]);
        }
      } else if (results) {
        return sanitizeRFQForSupplier(results);
      }
    });

    this.before(['CREATE', 'UPDATE'], RFQs, async (req) => {
      requireAuthenticatedUser(req);
      if (req.event === 'CREATE') {
        req.data.status = 'Draft';
        assertFutureTimestamp(req.data.submissionDeadline, 'Submission deadline', req);
      } else if (req.data.status !== undefined) {
        return throwForbidden(req, 'Direct status updates are forbidden. Use publishRFQ or closeRFQ actions.');
      }
    });

    this.before('CREATE', RFQSuppliers, async (req) => {
      requireAuthenticatedUser(req);
      const supplierId = req.data.supplier_ID;
      if (!supplierId) return throwBadRequest(req, 'supplier_ID is required.');
      const supplier = await SELECT.one.from('smartprocure.Suppliers').where({ ID: supplierId });
      assertSupplierEligibleForRFQ(supplier, req);
    });

    this.on('createRFQFromPR', async (req) => {
      const user = requireAuthenticatedUser(req);
      const { purchaseRequisitionId, title, submissionDeadline, description } = req.data;

      if (!purchaseRequisitionId) return throwBadRequest(req, 'purchaseRequisitionId is required.');
      assertFutureTimestamp(submissionDeadline, 'Submission deadline', req);

      const pr = await SELECT.one.from('smartprocure.PurchaseRequisitions').where({ ID: purchaseRequisitionId });
      if (!pr) return throwNotFound(req, `PurchaseRequisition ${purchaseRequisitionId} was not found.`);

      assertPRReadyForRFQ(pr, req);
      assertValidPRTransition(pr.status, 'RFQCreated', req);

      const prItems = await SELECT.from('smartprocure.PurchaseRequisitionItems')
        .where({ purchaseRequisition_ID: purchaseRequisitionId })
        .orderBy('lineNumber');

      const creatorUser = await SELECT.one.from('smartprocure.Users').where({ externalSubjectId: user.id });
      const rfqId = randomUUID();
      const rfqNumber = `RFQ-${Date.now()}`;
      const rfqItems = buildRFQItemsFromPRItems(rfqId, prItems);

      await INSERT.into(RFQs).entries({
        ID: rfqId,
        rfqNumber,
        purchaseRequisition_ID: purchaseRequisitionId,
        title: title || pr.title,
        description: description || pr.justification || null,
        currency_code: pr.currency_code || null,
        submissionDeadline,
        status: 'Draft',
        creator_ID: creatorUser?.ID || pr.requester_ID
      });

      await INSERT.into(RFQItems).entries(rfqItems);
      await UPDATE('smartprocure.PurchaseRequisitions').set({ status: 'RFQCreated' }).where({ ID: purchaseRequisitionId });

      await recordAuditLog({
        req,
        action: 'RFQ_CREATED_FROM_PR',
        entityType: 'RFQs',
        entityId: rfqId,
        newValues: { rfqNumber, purchaseRequisitionId, itemCount: rfqItems.length }
      });

      return SELECT.one.from(RFQs).where({ ID: rfqId });
    });

    this.on('inviteSuppliers', async (req) => {
      requireAuthenticatedUser(req);
      const { rfqId, supplierIds, notes } = req.data;

      if (!rfqId || !Array.isArray(supplierIds) || supplierIds.length === 0) {
        return throwBadRequest(req, 'rfqId and a non-empty supplierIds list are required.');
      }

      const rfq = await SELECT.one.from(RFQs).where({ ID: rfqId });
      if (!rfq) return throwNotFound(req, `RFQ ${rfqId} was not found.`);
      if (!['Draft', 'Published'].includes(rfq.status)) {
        return throwBadRequest(req, `Cannot invite suppliers when RFQ is in status "${rfq.status}".`);
      }

      const uniqueIds = [...new Set(supplierIds)];
      const existingInvites = await SELECT.from(RFQSuppliers).where({ rfq_ID: rfqId });
      const alreadyInvited = new Set(existingInvites.map((i) => i.supplier_ID));

      const toInsert = [];
      const invitedAt = new Date().toISOString();

      for (const supplierId of uniqueIds) {
        const supplier = await SELECT.one.from('smartprocure.Suppliers').where({ ID: supplierId });
        if (!supplier) return throwNotFound(req, `Supplier ${supplierId} was not found.`);
        assertSupplierEligibleForRFQ(supplier, req);

        if (!alreadyInvited.has(supplierId)) {
          toInsert.push({
            ID: randomUUID(),
            rfq_ID: rfqId,
            supplier_ID: supplierId,
            invitedAt,
            invitationStatus: 'Invited',
            notes: notes || null
          });
        }
      }

      if (toInsert.length > 0) {
        await INSERT.into(RFQSuppliers).entries(toInsert);
      }

      await recordAuditLog({
        req,
        action: 'RFQ_SUPPLIERS_INVITED',
        entityType: 'RFQs',
        entityId: rfqId,
        newValues: { newlyInvitedCount: toInsert.length, supplierIds: uniqueIds }
      });

      return SELECT.from(RFQSuppliers).where({ rfq_ID: rfqId });
    });

    this.on('publishRFQ', async (req) => {
      requireAuthenticatedUser(req);
      const { rfqId } = req.data;
      if (!rfqId) return throwBadRequest(req, 'rfqId is required.');

      const rfq = await SELECT.one.from(RFQs).where({ ID: rfqId });
      if (!rfq) return throwNotFound(req, `RFQ ${rfqId} was not found.`);

      assertValidRFQTransition(rfq.status, 'Published', req);
      assertFutureTimestamp(rfq.submissionDeadline, 'Submission deadline', req);

      const items = await SELECT.from(RFQItems).where({ rfq_ID: rfqId });
      if (items.length === 0) {
        return throwBadRequest(req, 'RFQ must have at least one item before publishing.', 'EMPTY_ITEMS');
      }

      const invites = await SELECT.from(RFQSuppliers).where({ rfq_ID: rfqId });
      if (invites.length === 0) {
        return throwBadRequest(req, 'At least one Approved supplier must be invited before publishing.', 'NO_SUPPLIERS_INVITED');
      }

      await UPDATE(RFQs).set({ status: 'Published' }).where({ ID: rfqId });

      await recordAuditLog({
        req,
        action: 'RFQ_PUBLISHED',
        entityType: 'RFQs',
        entityId: rfqId,
        oldValues: { status: rfq.status },
        newValues: { status: 'Published', invitedSupplierCount: invites.length }
      });

      return SELECT.one.from(RFQs).where({ ID: rfqId });
    });

    this.on('closeRFQ', async (req) => {
      requireAuthenticatedUser(req);
      const { rfqId } = req.data;
      if (!rfqId) return throwBadRequest(req, 'rfqId is required.');

      const rfq = await SELECT.one.from(RFQs).where({ ID: rfqId });
      if (!rfq) return throwNotFound(req, `RFQ ${rfqId} was not found.`);

      assertValidRFQTransition(rfq.status, 'Closed', req);

      await UPDATE(RFQs).set({ status: 'Closed' }).where({ ID: rfqId });

      await recordAuditLog({
        req,
        action: 'RFQ_CLOSED',
        entityType: 'RFQs',
        entityId: rfqId,
        oldValues: { status: rfq.status },
        newValues: { status: 'Closed' }
      });

      return SELECT.one.from(RFQs).where({ ID: rfqId });
    });

    this.on('compareQuotes', async (req) => {
      requireAuthenticatedUser(req);
      const { rfqId } = req.data;
      if (!rfqId) return throwBadRequest(req, 'rfqId is required.');

      const rfq = await SELECT.one.from(RFQs).where({ ID: rfqId });
      if (!rfq) return throwNotFound(req, `RFQ ${rfqId} was not found.`);

      const pr = await SELECT.one.from('smartprocure.PurchaseRequisitions').where({ ID: rfq.purchaseRequisition_ID });
      const quotes = await SELECT.from('smartprocure.SupplierQuotes').where({ rfq_ID: rfqId });

      const supplierIds = [...new Set(quotes.map((q) => q.supplier_ID))];
      const suppliers = supplierIds.length
        ? await SELECT.from('smartprocure.Suppliers').where({ ID: { in: supplierIds } })
        : [];
      const suppliersById = new Map(suppliers.map((s) => [s.ID, s]));

      return buildQuoteComparison(quotes, suppliersById, pr?.estimatedTotalAmount || 0);
    });

    this.on('proposeWinningQuote', async (req) => {
      requireAuthenticatedUser(req);
      const { rfqId, quoteId, reason } = req.data;
      if (!rfqId || !quoteId) return throwBadRequest(req, 'rfqId and quoteId are required.');

      const rfq = await SELECT.one.from(RFQs).where({ ID: rfqId });
      if (!rfq) return throwNotFound(req, `RFQ ${rfqId} was not found.`);

      const quote = await SELECT.one.from('smartprocure.SupplierQuotes').where({ ID: quoteId, rfq_ID: rfqId });
      if (!quote) return throwNotFound(req, `Quote ${quoteId} was not found for RFQ ${rfqId}.`);

      if (rfq.status !== 'UnderEvaluation') {
        assertValidRFQTransition(rfq.status, 'UnderEvaluation', req);
      }
      if (quote.status !== 'UnderEvaluation') {
        assertValidQuoteTransition(quote.status, 'UnderEvaluation', req);
        await UPDATE('smartprocure.SupplierQuotes').set({ status: 'UnderEvaluation' }).where({ ID: quoteId });
      }

      await UPDATE(RFQs)
        .set({ status: 'UnderEvaluation', awardedQuote_ID: quoteId })
        .where({ ID: rfqId });

      await recordAuditLog({
        req,
        action: 'RFQ_WINNING_QUOTE_PROPOSED',
        entityType: 'RFQs',
        entityId: rfqId,
        newValues: { proposedQuoteId: quoteId, reason: reason || null }
      });

      return SELECT.one.from(RFQs).where({ ID: rfqId });
    });

    return super.init();
  }
};

