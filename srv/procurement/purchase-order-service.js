/**
 * CAP service handler for PurchaseOrderService.
 * Manages Quote->PO creation, approval submission, issuance, delivery tracking, and completion.
 */

const { randomUUID } = require('crypto');
const cds = require('@sap/cds');
const { requireAuthenticatedUser } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwForbidden, throwNotFound } = require('../lib/errors');
const { assertFutureOrPresentDate } = require('../lib/procurement-rules');
const {
  assertValidPOTransition,
  assertQuoteReadyForPO,
  buildPOItemsFromQuoteItems,
  applyDeliveryUpdate
} = require('../lib/quote-po-rules');

module.exports = class PurchaseOrderService extends cds.ApplicationService {
  init() {
    const { PurchaseOrders, PurchaseOrderItems } = this.entities;

    this.before(['CREATE', 'UPDATE'], PurchaseOrders, async (req) => {
      requireAuthenticatedUser(req);
      if (req.event === 'CREATE') {
        req.data.status = 'Draft';
      } else if (req.data.status !== undefined || req.data.totalAmount !== undefined) {
        return throwForbidden(req, 'Direct updates to status or totalAmount are forbidden. Use PO lifecycle actions.');
      }
      if (req.data.expectedDeliveryDate !== undefined) {
        assertFutureOrPresentDate(req.data.expectedDeliveryDate, 'Expected delivery date', req);
      }
    });

    this.on('createPOFromQuote', async (req) => {
      const user = requireAuthenticatedUser(req);
      const { quoteId, deliveryAddress, expectedDeliveryDate } = req.data;
      if (!quoteId) return throwBadRequest(req, 'quoteId is required.');
      if (expectedDeliveryDate) {
        assertFutureOrPresentDate(expectedDeliveryDate, 'Expected delivery date', req);
      }

      const quote = await SELECT.one.from('smartprocure.SupplierQuotes').where({ ID: quoteId });
      if (!quote) return throwNotFound(req, `SupplierQuote ${quoteId} was not found.`);

      const supplier = await SELECT.one.from('smartprocure.Suppliers').where({ ID: quote.supplier_ID });
      assertQuoteReadyForPO(quote, supplier, req);

      const rfq = await SELECT.one.from('smartprocure.RFQs').where({ ID: quote.rfq_ID });
      const quoteItems = await SELECT.from('smartprocure.SupplierQuoteItems')
        .where({ supplierQuote_ID: quoteId })
        .orderBy('lineNumber');
      const rfqItems = await SELECT.from('smartprocure.RFQItems').where({ rfq_ID: quote.rfq_ID });
      const rfqItemsById = new Map(rfqItems.map((i) => [i.ID, i]));

      const creatorUser = await SELECT.one.from('smartprocure.Users').where({ externalSubjectId: user.id });
      const poId = randomUUID();
      const poNumber = `PO-${Date.now()}`;
      const { totalAmount, items: poItems } = buildPOItemsFromQuoteItems(poId, quoteItems, rfqItemsById);

      await INSERT.into(PurchaseOrders).entries({
        ID: poId,
        poNumber,
        supplier_ID: quote.supplier_ID,
        purchaseRequisition_ID: rfq?.purchaseRequisition_ID || null,
        rfq_ID: quote.rfq_ID,
        supplierQuote_ID: quoteId,
        creator_ID: creatorUser?.ID || supplier.user_ID,
        currency_code: quote.currency_code || rfq?.currency_code || null,
        totalAmount,
        paymentTerms: quote.paymentTerms || null,
        deliveryAddress: deliveryAddress || null,
        expectedDeliveryDate: expectedDeliveryDate || null,
        status: 'Draft'
      });

      await INSERT.into(PurchaseOrderItems).entries(poItems);

      await recordAuditLog({
        req,
        action: 'PO_CREATED_FROM_QUOTE',
        entityType: 'PurchaseOrders',
        entityId: poId,
        newValues: { poNumber, quoteId, supplierId: quote.supplier_ID, totalAmount }
      });

      return SELECT.one.from(PurchaseOrders).where({ ID: poId });
    });

    this.on('submitPOForApproval', async (req) => {
      requireAuthenticatedUser(req);
      const { purchaseOrderId } = req.data;
      if (!purchaseOrderId) return throwBadRequest(req, 'purchaseOrderId is required.');

      const po = await SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
      if (!po) return throwNotFound(req, `PurchaseOrder ${purchaseOrderId} was not found.`);

      assertValidPOTransition(po.status, 'PendingApproval', req);
      const items = await SELECT.from(PurchaseOrderItems).where({ purchaseOrder_ID: purchaseOrderId });
      if (items.length === 0) {
        return throwBadRequest(req, 'PurchaseOrder must have at least one line item.', 'EMPTY_ITEMS');
      }

      await UPDATE(PurchaseOrders).set({ status: 'PendingApproval' }).where({ ID: purchaseOrderId });

      await recordAuditLog({
        req,
        action: 'PO_SUBMITTED_FOR_APPROVAL',
        entityType: 'PurchaseOrders',
        entityId: purchaseOrderId,
        oldValues: { status: po.status },
        newValues: { status: 'PendingApproval' }
      });

      return SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
    });

    this.on('issuePO', async (req) => {
      requireAuthenticatedUser(req);
      const { purchaseOrderId } = req.data;
      if (!purchaseOrderId) return throwBadRequest(req, 'purchaseOrderId is required.');

      const po = await SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
      if (!po) return throwNotFound(req, `PurchaseOrder ${purchaseOrderId} was not found.`);

      assertValidPOTransition(po.status, 'Issued', req);
      const issuedAt = new Date().toISOString();

      await UPDATE(PurchaseOrders).set({ status: 'Issued', issuedAt }).where({ ID: purchaseOrderId });

      await recordAuditLog({
        req,
        action: 'PO_ISSUED',
        entityType: 'PurchaseOrders',
        entityId: purchaseOrderId,
        oldValues: { status: po.status },
        newValues: { status: 'Issued', issuedAt }
      });

      return SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
    });

    this.on('recordDelivery', async (req) => {
      requireAuthenticatedUser(req);
      const { purchaseOrderId, deliveries } = req.data;
      if (!purchaseOrderId) return throwBadRequest(req, 'purchaseOrderId is required.');

      const po = await SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
      if (!po) return throwNotFound(req, `PurchaseOrder ${purchaseOrderId} was not found.`);

      const items = await SELECT.from(PurchaseOrderItems).where({ purchaseOrder_ID: purchaseOrderId });
      const { nextPOStatus, items: updatedItems } = applyDeliveryUpdate(items, deliveries, req);
      assertValidPOTransition(po.status, nextPOStatus, req);

      for (const item of updatedItems) {
        await UPDATE(PurchaseOrderItems)
          .set({ receivedQuantity: item.receivedQuantity })
          .where({ ID: item.ID });
      }

      const patch = { status: nextPOStatus };
      if (nextPOStatus === 'Delivered') {
        patch.actualDeliveryDate = new Date().toISOString().slice(0, 10);
      }

      await UPDATE(PurchaseOrders).set(patch).where({ ID: purchaseOrderId });

      await recordAuditLog({
        req,
        action: 'PO_DELIVERY_RECORDED',
        entityType: 'PurchaseOrders',
        entityId: purchaseOrderId,
        oldValues: { status: po.status },
        newValues: patch
      });

      return SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
    });

    this.on('completePO', async (req) => {
      requireAuthenticatedUser(req);
      const { purchaseOrderId } = req.data;
      if (!purchaseOrderId) return throwBadRequest(req, 'purchaseOrderId is required.');

      const po = await SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
      if (!po) return throwNotFound(req, `PurchaseOrder ${purchaseOrderId} was not found.`);

      assertValidPOTransition(po.status, 'Completed', req);
      await UPDATE(PurchaseOrders).set({ status: 'Completed' }).where({ ID: purchaseOrderId });

      await recordAuditLog({
        req,
        action: 'PO_COMPLETED',
        entityType: 'PurchaseOrders',
        entityId: purchaseOrderId,
        oldValues: { status: po.status },
        newValues: { status: 'Completed' }
      });

      return SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId });
    });

    return super.init();
  }
};

