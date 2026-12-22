const test = require('node:test');
const assert = require('node:assert/strict');

const {
  assertValidPRTransition,
  assertValidRFQTransition,
  calculateRequisitionTotals,
  assertFutureOrPresentDate,
  assertFutureTimestamp,
  assertPRReadyForRFQ,
  assertSupplierEligibleForRFQ,
  buildRFQItemsFromPRItems,
  sanitizeRFQForSupplier
} = require('../../srv/lib/procurement-rules');

test('PR and RFQ state machines reject illegal status jumps', () => {
  assert.equal(assertValidPRTransition('Draft', 'Submitted'), true);
  assert.equal(assertValidPRTransition('Approved', 'RFQCreated'), true);
  assert.throws(
    () => assertValidPRTransition('Draft', 'Approved'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );

  assert.equal(assertValidRFQTransition('Draft', 'Published'), true);
  assert.equal(assertValidRFQTransition('Published', 'Closed'), true);
  assert.throws(
    () => assertValidRFQTransition('Draft', 'Awarded'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );
});

test('calculateRequisitionTotals computes line and header totals accurately and rejects invalid items', () => {
  const result = calculateRequisitionTotals([
    { lineNumber: 1, quantity: 3, estimatedUnitPrice: 120.5 },
    { lineNumber: 2, quantity: 2, estimatedUnitPrice: 49.99 }
  ]);

  assert.equal(result.items[0].estimatedLineTotal, 361.5);
  assert.equal(result.items[1].estimatedLineTotal, 99.98);
  assert.equal(result.estimatedTotalAmount, 461.48);

  assert.throws(
    () => calculateRequisitionTotals([]),
    (err) => err.status === 400 && err.code === 'EMPTY_ITEMS'
  );
  assert.throws(
    () => calculateRequisitionTotals([{ lineNumber: 1, quantity: 0, estimatedUnitPrice: 10 }]),
    (err) => err.status === 400 && err.code === 'INVALID_QUANTITY'
  );
  assert.throws(
    () => calculateRequisitionTotals([{ lineNumber: 1, quantity: 2, estimatedUnitPrice: -5 }]),
    (err) => err.status === 400 && err.code === 'INVALID_AMOUNT'
  );
});

test('Date and deadline validators reject past dates', () => {
  const fixedNow = new Date('2026-12-22T10:00:00Z');

  assert.equal(assertFutureOrPresentDate('2026-12-30', 'Required delivery date', null, fixedNow), true);
  assert.throws(
    () => assertFutureOrPresentDate('2026-12-01', 'Required delivery date', null, fixedNow),
    (err) => err.status === 400 && err.code === 'PAST_DATE'
  );

  assert.equal(assertFutureTimestamp('2026-12-25T17:00:00Z', 'Submission deadline', null, fixedNow), true);
  assert.throws(
    () => assertFutureTimestamp('2026-12-22T09:00:00Z', 'Submission deadline', null, fixedNow),
    (err) => err.status === 400 && err.code === 'PAST_DEADLINE'
  );
});

test('RFQ cannot be created from unapproved PR and non-approved suppliers cannot be invited', () => {
  assert.equal(assertPRReadyForRFQ({ ID: 'pr-1', status: 'Approved' }), true);
  assert.throws(
    () => assertPRReadyForRFQ({ ID: 'pr-2', status: 'Draft' }),
    (err) => err.status === 400 && err.code === 'PR_NOT_APPROVED'
  );
  assert.throws(
    () => assertPRReadyForRFQ({ ID: 'pr-3', status: 'Submitted' }),
    (err) => err.status === 400 && err.code === 'PR_NOT_APPROVED'
  );

  assert.equal(assertSupplierEligibleForRFQ({ ID: 'sup-1', status: 'Approved' }), true);
  for (const badStatus of ['Pending', 'Rejected', 'Inactive']) {
    assert.throws(
      () => assertSupplierEligibleForRFQ({ ID: 'sup-bad', status: badStatus }),
      (err) => err.status === 400 && err.code === 'SUPPLIER_NOT_APPROVED'
    );
  }
});

test('buildRFQItemsFromPRItems maps PR lines accurately', () => {
  const rfqItems = buildRFQItemsFromPRItems('rfq-1', [
    {
      ID: 'pri-1',
      lineNumber: 1,
      itemType: 'Product',
      product_ID: 'prod-1',
      description: 'Enterprise Laptop',
      quantity: 10,
      unitOfMeasure: 'EA',
      requiredDeliveryDate: '2027-01-15'
    }
  ]);

  assert.equal(rfqItems.length, 1);
  assert.equal(rfqItems[0].rfq_ID, 'rfq-1');
  assert.equal(rfqItems[0].purchaseRequisitionItem_ID, 'pri-1');
  assert.equal(rfqItems[0].quantity, 10);
});

test('sanitizeRFQForSupplier hides competitor invitations and quotes, and blocks non-invited suppliers', () => {
  const invitedSet = new Set(['rfq-1']);
  const rawRFQ = {
    ID: 'rfq-1',
    rfqNumber: 'RFQ-2026-001',
    title: 'Laptops',
    status: 'Published',
    invitedSuppliers: [{ supplier_ID: 'sup-1' }, { supplier_ID: 'sup-2' }],
    quotes: [{ ID: 'q-2', supplier_ID: 'sup-2', totalQuotedAmount: 5000 }]
  };

  const safe = sanitizeRFQForSupplier(rawRFQ, invitedSet);
  assert.equal(safe.rfqNumber, 'RFQ-2026-001');
  assert.equal('invitedSuppliers' in safe, false);
  assert.equal('quotes' in safe, false);

  assert.throws(
    () => sanitizeRFQForSupplier({ ID: 'rfq-other', title: 'Secret RFQ' }, invitedSet),
    (err) => err.status === 403
  );
});
