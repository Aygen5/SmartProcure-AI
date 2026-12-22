/**
 * Pure business rules and state machines for Purchase Requisitions (PR) and RFQs.
 * Kept DB-independent, simple, and modular so Faz 6/7 can reuse them cleanly.
 */

const { randomUUID } = require('crypto');
const { throwBadRequest, throwForbidden } = require('./errors');

const PR_TRANSITIONS = Object.freeze({
  Draft: ['Submitted', 'Cancelled'],
  Submitted: ['UnderReview', 'Cancelled'],
  UnderReview: ['Approved', 'Rejected', 'AdditionalInformationRequired'],
  AdditionalInformationRequired: ['Submitted', 'UnderReview', 'Cancelled'],
  Approved: ['RFQCreated', 'Closed'],
  RFQCreated: ['Fulfilled', 'Closed'],
  Fulfilled: ['Closed'],
  Closed: [],
  Rejected: [],
  Cancelled: []
});

const RFQ_TRANSITIONS = Object.freeze({
  Draft: ['Published', 'Cancelled'],
  Published: ['Closed', 'UnderEvaluation', 'Cancelled'],
  Closed: ['UnderEvaluation', 'Cancelled'],
  UnderEvaluation: ['Awarded', 'Cancelled'],
  Awarded: [],
  Cancelled: []
});

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function assertValidPRTransition(fromStatus, toStatus, req = null) {
  const allowed = PR_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid PurchaseRequisition transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

function assertValidRFQTransition(fromStatus, toStatus, req = null) {
  const allowed = RFQ_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid RFQ transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

/**
 * Validates PR items (positive quantity, non-negative estimated price) and computes totals.
 */
function calculateRequisitionTotals(items, req = null) {
  if (!Array.isArray(items) || items.length === 0) {
    return throwBadRequest(req, 'PurchaseRequisition must contain at least one item.', 'EMPTY_ITEMS');
  }

  let estimatedTotalAmount = 0;
  const computedItems = items.map((item) => {
    const qty = Number(item.quantity);
    const unitPrice = Number(item.estimatedUnitPrice ?? 0);

    if (Number.isNaN(qty) || qty <= 0) {
      throwBadRequest(req, `Line ${item.lineNumber || ''} quantity must be greater than 0.`.trim(), 'INVALID_QUANTITY');
    }
    if (Number.isNaN(unitPrice) || unitPrice < 0) {
      throwBadRequest(
        req,
        `Line ${item.lineNumber || ''} estimated unit price cannot be negative.`.trim(),
        'INVALID_AMOUNT'
      );
    }

    const estimatedLineTotal = round2(qty * unitPrice);
    estimatedTotalAmount = round2(estimatedTotalAmount + estimatedLineTotal);

    return {
      ...item,
      estimatedLineTotal
    };
  });

  return {
    estimatedTotalAmount,
    items: computedItems
  };
}

function assertFutureOrPresentDate(dateValue, fieldLabel = 'Date', req = null, now = new Date()) {
  if (!dateValue) {
    return throwBadRequest(req, `${fieldLabel} is required.`, 'REQUIRED_FIELD');
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return throwBadRequest(req, `${fieldLabel} is not a valid date.`, 'INVALID_DATE');
  }
  const todayMidnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (parsed < todayMidnight) {
    return throwBadRequest(req, `${fieldLabel} cannot be in the past.`, 'PAST_DATE');
  }
  return true;
}

function assertFutureTimestamp(timestampValue, fieldLabel = 'Submission deadline', req = null, now = new Date()) {
  if (!timestampValue) {
    return throwBadRequest(req, `${fieldLabel} is required.`, 'REQUIRED_FIELD');
  }
  const parsed = new Date(timestampValue);
  if (Number.isNaN(parsed.getTime())) {
    return throwBadRequest(req, `${fieldLabel} is not a valid timestamp.`, 'INVALID_DATE');
  }
  if (parsed <= now) {
    return throwBadRequest(req, `${fieldLabel} must be in the future.`, 'PAST_DEADLINE');
  }
  return true;
}

function assertPRReadyForRFQ(prRecord, req = null) {
  if (!prRecord || prRecord.status !== 'Approved') {
    return throwBadRequest(
      req,
      `RFQ can only be created from an Approved PurchaseRequisition (current status: ${prRecord?.status || 'Unknown'}).`,
      'PR_NOT_APPROVED'
    );
  }
  return true;
}

function assertSupplierEligibleForRFQ(supplierRecord, req = null) {
  if (!supplierRecord || supplierRecord.status !== 'Approved') {
    return throwBadRequest(
      req,
      `Only Approved suppliers can be invited to an RFQ (supplier status: ${supplierRecord?.status || 'Unknown'}).`,
      'SUPPLIER_NOT_APPROVED'
    );
  }
  return true;
}

function buildRFQItemsFromPRItems(rfqId, prItems) {
  if (!Array.isArray(prItems) || prItems.length === 0) {
    return throwBadRequest(null, 'Cannot create RFQ without PurchaseRequisition items.', 'EMPTY_ITEMS');
  }
  return prItems.map((item, idx) => ({
    ID: randomUUID(),
    rfq_ID: rfqId,
    purchaseRequisitionItem_ID: item.ID || null,
    lineNumber: item.lineNumber || idx + 1,
    itemType: item.itemType,
    product_ID: item.product_ID || null,
    service_ID: item.service_ID || null,
    description: item.description,
    quantity: item.quantity,
    unitOfMeasure: item.unitOfMeasure,
    targetDeliveryDate: item.requiredDeliveryDate || null
  }));
}

/**
 * Strips competitor-sensitive navigation fields from RFQ records returned to Supplier callers.
 */
function sanitizeRFQForSupplier(rfqRecord, invitedSupplierIdsSet) {
  if (!rfqRecord) return null;
  if (invitedSupplierIdsSet && !invitedSupplierIdsSet.has(rfqRecord.ID)) {
    return throwForbidden(null, 'Access denied: you were not invited to this RFQ.');
  }
  const { invitedSuppliers, quotes, ...safeSummary } = rfqRecord;
  return safeSummary;
}

module.exports = {
  PR_TRANSITIONS,
  RFQ_TRANSITIONS,
  round2,
  assertValidPRTransition,
  assertValidRFQTransition,
  calculateRequisitionTotals,
  assertFutureOrPresentDate,
  assertFutureTimestamp,
  assertPRReadyForRFQ,
  assertSupplierEligibleForRFQ,
  buildRFQItemsFromPRItems,
  sanitizeRFQForSupplier
};
