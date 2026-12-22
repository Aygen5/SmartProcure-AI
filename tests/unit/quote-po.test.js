const test = require('node:test');
const assert = require('node:assert/strict');

const {
  assertValidQuoteTransition,
  assertValidPOTransition,
  assertQuoteEligibleForSubmission,
  calculateQuoteTotals,
  buildQuoteComparison,
  assertQuoteReadyForPO,
  buildPOItemsFromQuoteItems,
  applyDeliveryUpdate
} = require('../../srv/lib/quote-po-rules');

test('Quote and PO state machines reject illegal transitions', () => {
  assert.equal(assertValidQuoteTransition('Draft', 'Submitted'), true);
  assert.throws(
    () => assertValidQuoteTransition('Draft', 'Selected'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );

  assert.equal(assertValidPOTransition('Approved', 'Issued'), true);
  assert.throws(
    () => assertValidPOTransition('Draft', 'Issued'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );
});

test('Expired RFQ deadline, uninvited supplier, and duplicate quote are rejected', () => {
  const now = new Date('2026-12-22T12:00:00Z');
  const openRFQ = { ID: 'rfq-1', status: 'Published', submissionDeadline: '2026-12-30T12:00:00Z' };
  const expiredRFQ = { ID: 'rfq-2', status: 'Published', submissionDeadline: '2026-12-20T12:00:00Z' };
  const invite = { supplier_ID: 'sup-1', invitationStatus: 'Invited' };

  assert.equal(assertQuoteEligibleForSubmission(openRFQ, invite, [], now), true);

  assert.throws(
    () => assertQuoteEligibleForSubmission(expiredRFQ, invite, [], now),
    (err) => err.status === 400 && err.code === 'RFQ_DEADLINE_PASSED'
  );

  assert.throws(
    () => assertQuoteEligibleForSubmission(openRFQ, null, [], now),
    (err) => err.status === 403
  );

  assert.throws(
    () => assertQuoteEligibleForSubmission(openRFQ, invite, [{ status: 'Submitted' }], now),
    (err) => err.status === 400 && err.code === 'DUPLICATE_QUOTE'
  );
});

test('calculateQuoteTotals and buildQuoteComparison compute totals and budget variances', () => {
  const totals = calculateQuoteTotals([
    { lineNumber: 1, offeredQuantity: 5, unitPrice: 100 },
    { lineNumber: 2, offeredQuantity: 2, unitPrice: 250.5 }
  ]);
  assert.equal(totals.totalQuotedAmount, 1001);

  const suppliers = new Map([
    ['sup-1', { companyName: 'Alpha Tech', overallScore: 91.5 }],
    ['sup-2', { companyName: 'Beta Supply', overallScore: 82.0 }]
  ]);

  const ranked = buildQuoteComparison(
    [
      { ID: 'q2', quoteNumber: 'Q-2', supplier_ID: 'sup-2', totalQuotedAmount: 1200, status: 'Submitted', estimatedDeliveryDays: 10 },
      { ID: 'q1', quoteNumber: 'Q-1', supplier_ID: 'sup-1', totalQuotedAmount: 950, status: 'Submitted', estimatedDeliveryDays: 7 },
      { ID: 'q3', quoteNumber: 'Q-3', supplier_ID: 'sup-2', totalQuotedAmount: 500, status: 'Draft' }
    ],
    suppliers,
    1000
  );

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].quoteNumber, 'Q-1');
  assert.equal(ranked[0].budgetVariance, -50);
  assert.equal(ranked[0].budgetVariancePercent, -5);
  assert.equal(ranked[1].budgetVariancePercent, 20);
});

test('PO can only be created from Selected quote with Approved supplier and preserves line totals', () => {
  assert.throws(
    () => assertQuoteReadyForPO({ status: 'Submitted' }, { status: 'Approved' }),
    (err) => err.status === 400 && err.code === 'QUOTE_NOT_SELECTED'
  );
  assert.throws(
    () => assertQuoteReadyForPO({ status: 'Selected' }, { status: 'Inactive' }),
    (err) => err.status === 400 && err.code === 'SUPPLIER_NOT_APPROVED'
  );

  assert.equal(assertQuoteReadyForPO({ status: 'Selected' }, { status: 'Approved' }), true);

  const rfqItems = new Map([
    ['ri-1', { ID: 'ri-1', itemType: 'Product', product_ID: 'p-1', description: 'Laptop' }]
  ]);
  const poData = buildPOItemsFromQuoteItems(
    'po-1',
    [{ ID: 'qi-1', rfqItem_ID: 'ri-1', lineNumber: 1, offeredQuantity: 10, unitOfMeasure: 'EA', unitPrice: 950 }],
    rfqItems
  );

  assert.equal(poData.totalAmount, 9500);
  assert.equal(poData.items[0].description, 'Laptop');
  assert.equal(poData.items[0].receivedQuantity, 0);
});

test('applyDeliveryUpdate handles partial vs full delivery and blocks over-delivery', () => {
  const poItems = [{ ID: 'poi-1', lineNumber: 1, quantity: 10, receivedQuantity: 0 }];

  const partial = applyDeliveryUpdate(poItems, [{ poItemId: 'poi-1', receivedDelta: 4 }]);
  assert.equal(partial.nextPOStatus, 'PartiallyDelivered');
  assert.equal(partial.items[0].receivedQuantity, 4);

  const full = applyDeliveryUpdate(partial.items, [{ poItemId: 'poi-1', receivedDelta: 6 }]);
  assert.equal(full.nextPOStatus, 'Delivered');
  assert.equal(full.items[0].receivedQuantity, 10);

  assert.throws(
    () => applyDeliveryUpdate(partial.items, [{ poItemId: 'poi-1', receivedDelta: 7 }]),
    (err) => err.status === 400 && err.code === 'OVER_DELIVERY'
  );
});
