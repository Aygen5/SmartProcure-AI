/**
 * CAP service handler for PurchaseRequisitionService.
 * Validates delivery dates, item quantities/prices, and controlled PR state transitions.
 */

const cds = require('@sap/cds');
const { requireAuthenticatedUser } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwForbidden, throwNotFound } = require('../lib/errors');
const {
  assertValidPRTransition,
  calculateRequisitionTotals,
  assertFutureOrPresentDate
} = require('../lib/procurement-rules');

const EDITABLE_PR_STATUSES = new Set(['Draft', 'AdditionalInformationRequired']);

module.exports = class PurchaseRequisitionService extends cds.ApplicationService {
  init() {
    const { PurchaseRequisitions, PurchaseRequisitionItems } = this.entities;

    this.before('CREATE', PurchaseRequisitions, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      data.status = 'Draft';
      assertFutureOrPresentDate(data.requiredDeliveryDate, 'Required delivery date', req);

      if (Array.isArray(data.items) && data.items.length > 0) {
        const computed = calculateRequisitionTotals(data.items, req);
        data.items = computed.items;
        data.estimatedTotalAmount = computed.estimatedTotalAmount;
      } else {
        data.estimatedTotalAmount = 0;
      }
    });

    this.before('UPDATE', PurchaseRequisitions, async (req) => {
      requireAuthenticatedUser(req);
      if (req.data.status !== undefined) {
        return throwForbidden(req, 'Direct status updates are forbidden. Use submitRequisition, cancelRequisition, or ApprovalService.');
      }

      const prId = req.data.ID || req.params?.[0]?.ID;
      if (prId) {
        const existing = await SELECT.one.from(PurchaseRequisitions).where({ ID: prId });
        if (!existing) return throwNotFound(req, `PurchaseRequisition ${prId} was not found.`);
        if (!EDITABLE_PR_STATUSES.has(existing.status)) {
          return throwBadRequest(req, `Cannot modify PurchaseRequisition in status "${existing.status}".`, 'PR_LOCKED');
        }
      }

      if (req.data.requiredDeliveryDate !== undefined) {
        assertFutureOrPresentDate(req.data.requiredDeliveryDate, 'Required delivery date', req);
      }
    });

    this.before(['CREATE', 'UPDATE'], PurchaseRequisitionItems, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      if (data.quantity !== undefined && Number(data.quantity) <= 0) {
        return throwBadRequest(req, 'Quantity must be greater than 0.', 'INVALID_QUANTITY');
      }
      if (data.estimatedUnitPrice !== undefined && Number(data.estimatedUnitPrice) < 0) {
        return throwBadRequest(req, 'Estimated unit price cannot be negative.', 'INVALID_AMOUNT');
      }
      if (data.quantity !== undefined && data.estimatedUnitPrice !== undefined) {
        const computed = calculateRequisitionTotals([data], req);
        data.estimatedLineTotal = computed.items[0].estimatedLineTotal;
      }
    });

    this.on('submitRequisition', async (req) => {
      requireAuthenticatedUser(req);
      const { requisitionId } = req.data;
      if (!requisitionId) return throwBadRequest(req, 'requisitionId is required.');

      const pr = await SELECT.one.from(PurchaseRequisitions).where({ ID: requisitionId });
      if (!pr) return throwNotFound(req, `PurchaseRequisition ${requisitionId} was not found.`);

      assertFutureOrPresentDate(pr.requiredDeliveryDate, 'Required delivery date', req);
      assertValidPRTransition(pr.status, 'Submitted', req);

      const items = await SELECT.from(PurchaseRequisitionItems).where({ purchaseRequisition_ID: requisitionId });
      const { estimatedTotalAmount, items: computedItems } = calculateRequisitionTotals(items, req);

      for (const item of computedItems) {
        await UPDATE(PurchaseRequisitionItems)
          .set({ estimatedLineTotal: item.estimatedLineTotal })
          .where({ ID: item.ID });
      }

      const submittedAt = new Date().toISOString();
      await UPDATE(PurchaseRequisitions)
        .set({ status: 'Submitted', submittedAt, estimatedTotalAmount })
        .where({ ID: requisitionId });

      await recordAuditLog({
        req,
        action: 'PR_SUBMITTED',
        entityType: 'PurchaseRequisitions',
        entityId: requisitionId,
        oldValues: { status: pr.status },
        newValues: { status: 'Submitted', estimatedTotalAmount, submittedAt }
      });

      return SELECT.one.from(PurchaseRequisitions).where({ ID: requisitionId });
    });

    this.on('cancelRequisition', async (req) => {
      requireAuthenticatedUser(req);
      const { requisitionId, reason } = req.data;
      if (!requisitionId) return throwBadRequest(req, 'requisitionId is required.');

      const pr = await SELECT.one.from(PurchaseRequisitions).where({ ID: requisitionId });
      if (!pr) return throwNotFound(req, `PurchaseRequisition ${requisitionId} was not found.`);

      assertValidPRTransition(pr.status, 'Cancelled', req);

      await UPDATE(PurchaseRequisitions).set({ status: 'Cancelled' }).where({ ID: requisitionId });

      await recordAuditLog({
        req,
        action: 'PR_CANCELLED',
        entityType: 'PurchaseRequisitions',
        entityId: requisitionId,
        oldValues: { status: pr.status },
        newValues: { status: 'Cancelled', reason: reason || null }
      });

      return SELECT.one.from(PurchaseRequisitions).where({ ID: requisitionId });
    });

    return super.init();
  }
};
