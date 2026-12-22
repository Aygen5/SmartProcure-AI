/**
 * Pure business rules, state machines, comparison, and PO generation helpers
 * for SupplierQuoteService, RFQService comparison, and PurchaseOrderService.
 */

const { randomUUID } = require('crypto');
const { throwBadRequest, throwForbidden } = require('./errors');
const { round2 } = require('./procurement-rules');

const QUOTE_TRANSITIONS = Object.freeze({
  Draft: ['Submitted', 'Withdrawn'],
  Submitted: ['UnderEvaluation', 'Withdrawn'],
  UnderEvaluation: ['Selected', 'NotSelected', 'Withdrawn'],
  Selected: [],
  NotSelected: [],
  Withdrawn: []
});

const PO_TRANSITIONS = Object.freeze({
  Draft: ['PendingApproval', 'Cancelled'],
  PendingApproval: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Issued', 'Cancelled'],
  Issued: ['PartiallyDelivered', 'Delivered', 'Cancelled'],
  PartiallyDelivered: ['PartiallyDelivered', 'Delivered'],
  Delivered: ['Completed'],
  Completed: [],
  Rejected: [],
  Cancelled: []
});

function assertValidQuoteTransition(fromStatus, toStatus, req = null) {
  const allowed = QUOTE_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid SupplierQuote transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

function assertValidPOTransition(fromStatus, toStatus, req = null) {
  const allowed = PO_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid PurchaseOrder transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

function assertQuoteEligibleForSubmission(rfqRecord, invitationRecord, activeSupplierQuotes = [], now = new Date(), req = null) {
  if (!rfqRecord || rfqRecord.status !== 'Published') {
    return throwBadRequest(
      req,
      `Quotes can only be submitted for a Published RFQ (current status: ${rfqRecord?.status || 'Unknown'}).`,
      'RFQ_NOT_OPEN'
    );
  }

  const deadline = new Date(rfqRecord.submissionDeadline);
  if (Number.isNaN(deadline.getTime()) || deadline <= now) {
    return throwBadRequest(req, 'RFQ submission deadline has already passed.', 'RFQ_DEADLINE_PASSED');
  }

  if (!invitationRecord || ['Declined', 'Expired'].includes(invitationRecord.invitationStatus)) {
    return throwForbidden(req, 'Access denied: supplier is not actively invited to this RFQ.');
  }

  const hasActiveQuote = activeSupplierQuotes.some((q) =>
    ['Submitted', 'UnderEvaluation', 'Selected'].includes(q.status)
  );
  if (hasActiveQuote) {
    return throwBadRequest(req, 'Supplier already has an active submitted quote for this RFQ.', 'DUPLICATE_QUOTE');
  }

  return true;
}

function calculateQuoteTotals(items, req = null) {
  if (!Array.isArray(items) || items.length === 0) {
    return throwBadRequest(req, 'SupplierQuote must contain at least one line item.', 'EMPTY_ITEMS');
  }

  let totalQuotedAmount = 0;
  const computedItems = items.map((item) => {
    const qty = Number(item.offeredQuantity);
    const unitPrice = Number(item.unitPrice);

    if (Number.isNaN(qty) || qty <= 0) {
      throwBadRequest(req, `Quote line ${item.lineNumber || ''} offeredQuantity must be > 0.`.trim(), 'INVALID_QUANTITY');
    }
    if (Number.isNaN(unitPrice) || unitPrice < 0) {
      throwBadRequest(req, `Quote line ${item.lineNumber || ''} unitPrice cannot be negative.`.trim(), 'INVALID_AMOUNT');
    }

    const lineTotal = round2(qty * unitPrice);
    totalQuotedAmount = round2(totalQuotedAmount + lineTotal);

    return { ...item, lineTotal };
  });

  return { totalQuotedAmount, items: computedItems };
}

function buildQuoteComparison(quotes, suppliersById, prEstimatedBudget = 0) {
  const comparable = (quotes || []).filter((q) =>
    ['Submitted', 'UnderEvaluation', 'Selected'].includes(q.status)
  );

  const budget = Number(prEstimatedBudget || 0);

  return comparable
    .map((q) => {
      const supplier = suppliersById.get(q.supplier_ID) || {};
      const amount = Number(q.totalQuotedAmount || 0);
      const budgetVariance = budget > 0 ? round2(amount - budget) : 0;
      const budgetVariancePercent = budget > 0 ? round2(((amount - budget) / budget) * 100) : 0;

      return {
        quoteId: q.ID,
        quoteNumber: q.quoteNumber,
        supplierId: q.supplier_ID,
        supplierName: supplier.companyName || 'Unknown',
        supplierScore: supplier.overallScore ?? null,
        totalQuotedAmount: round2(amount),
        currency: q.currency_code || null,
        estimatedDeliveryDays: q.estimatedDeliveryDays ?? null,
        paymentTerms: q.paymentTerms || null,
        deliveryTerms: q.deliveryTerms || null,
        status: q.status,
        budgetVariance,
        budgetVariancePercent
      };
    })
    .sort((a, b) => a.totalQuotedAmount - b.totalQuotedAmount);
}

function assertQuoteReadyForPO(quoteRecord, supplierRecord, req = null) {
  if (!quoteRecord || quoteRecord.status !== 'Selected') {
    return throwBadRequest(
      req,
      `PurchaseOrder can only be created from a Selected quote (current status: ${quoteRecord?.status || 'Unknown'}).`,
      'QUOTE_NOT_SELECTED'
    );
  }
  if (!supplierRecord || supplierRecord.status !== 'Approved') {
    return throwBadRequest(
      req,
      `PurchaseOrder requires an Approved supplier (current status: ${supplierRecord?.status || 'Unknown'}).`,
      'SUPPLIER_NOT_APPROVED'
    );
  }
  return true;
}

function buildPOItemsFromQuoteItems(poId, quoteItems, rfqItemsById) {
  if (!Array.isArray(quoteItems) || quoteItems.length === 0) {
    return throwBadRequest(null, 'Cannot create PurchaseOrder without quote items.', 'EMPTY_ITEMS');
  }

  let totalAmount = 0;
  const poItems = quoteItems.map((qItem, idx) => {
    const rfqItem = rfqItemsById.get(qItem.rfqItem_ID) || {};
    const qty = Number(qItem.offeredQuantity);
    const price = Number(qItem.unitPrice);
    const lineTotal = round2(qty * price);
    totalAmount = round2(totalAmount + lineTotal);

    return {
      ID: randomUUID(),
      purchaseOrder_ID: poId,
      supplierQuoteItem_ID: qItem.ID || null,
      lineNumber: qItem.lineNumber || idx + 1,
      itemType: rfqItem.itemType || 'Product',
      product_ID: rfqItem.product_ID || null,
      service_ID: rfqItem.service_ID || null,
      description: rfqItem.description || qItem.notes || `Line ${idx + 1}`,
      quantity: qty,
      unitOfMeasure: qItem.unitOfMeasure,
      unitPrice: price,
      lineTotal,
      receivedQuantity: 0
    };
  });

  return { totalAmount, items: poItems };
}

function applyDeliveryUpdate(poItems, deliveries, req = null) {
  if (!Array.isArray(deliveries) || deliveries.length === 0) {
    return throwBadRequest(req, 'At least one delivery line update is required.', 'EMPTY_DELIVERY');
  }

  const deliveryMap = new Map();
  for (const d of deliveries) {
    const qty = Number(d.receivedDelta);
    if (Number.isNaN(qty) || qty <= 0) {
      return throwBadRequest(req, 'receivedDelta must be greater than 0.', 'INVALID_QUANTITY');
    }
    deliveryMap.set(d.poItemId, (deliveryMap.get(d.poItemId) || 0) + qty);
  }

  const updatedItems = poItems.map((item) => {
    const delta = deliveryMap.get(item.ID) || 0;
    if (delta === 0) return item;

    const newReceived = Number(item.receivedQuantity || 0) + delta;
    if (newReceived > Number(item.quantity)) {
      throwBadRequest(
        req,
        `Received quantity (${newReceived}) cannot exceed ordered quantity (${item.quantity}) on line ${item.lineNumber}.`,
        'OVER_DELIVERY'
      );
    }
    return { ...item, receivedQuantity: newReceived };
  });

  const allDelivered = updatedItems.every((i) => Number(i.receivedQuantity) >= Number(i.quantity));
  return {
    nextPOStatus: allDelivered ? 'Delivered' : 'PartiallyDelivered',
    items: updatedItems
  };
}

module.exports = {
  QUOTE_TRANSITIONS,
  PO_TRANSITIONS,
  assertValidQuoteTransition,
  assertValidPOTransition,
  assertQuoteEligibleForSubmission,
  calculateQuoteTotals,
  buildQuoteComparison,
  assertQuoteReadyForPO,
  buildPOItemsFromQuoteItems,
  applyDeliveryUpdate
};

