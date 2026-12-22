const test = require('node:test');
const assert = require('node:assert/strict');
const cds = require('@sap/cds');

const {
  assertCriteriaWeightsTotal100,
  calculateWeightedEvaluationScore,
  calculateOverallSupplierScore,
  assertValidApplicationTransition,
  assertValidSupplierStatusTransition
} = require('../../srv/lib/supplier-scoring');
const { assertSupplierOwnership } = require('../../srv/lib/auth-helpers');

test('assertCriteriaWeightsTotal100 accepts 30+25+25+20 and rejects invalid sums', () => {
  const validCriteria = [
    { ID: 'c1', code: 'PRICE', weightPercent: 30, maxScore: 100, isActive: true },
    { ID: 'c2', code: 'QUALITY', weightPercent: 25, maxScore: 100, isActive: true },
    { ID: 'c3', code: 'DELIVERY', weightPercent: 25, maxScore: 100, isActive: true },
    { ID: 'c4', code: 'RELIABILITY', weightPercent: 20, maxScore: 100, isActive: true }
  ];
  assert.equal(assertCriteriaWeightsTotal100(validCriteria), 100);

  const invalidCriteria = [
    { ID: 'c1', code: 'PRICE', weightPercent: 50, isActive: true },
    { ID: 'c2', code: 'QUALITY', weightPercent: 30, isActive: true }
  ];
  assert.throws(
    () => assertCriteriaWeightsTotal100(invalidCriteria),
    (err) => err.status === 400 && err.code === 'INVALID_CRITERIA_WEIGHTS'
  );
});

test('calculateWeightedEvaluationScore computes accurate weighted score and rejects out-of-range scores', () => {
  const criteriaById = new Map([
    ['c1', { ID: 'c1', code: 'PRICE', weightPercent: 30, maxScore: 100 }],
    ['c2', { ID: 'c2', code: 'QUALITY', weightPercent: 25, maxScore: 100 }],
    ['c3', { ID: 'c3', code: 'DELIVERY', weightPercent: 25, maxScore: 100 }],
    ['c4', { ID: 'c4', code: 'RELIABILITY', weightPercent: 20, maxScore: 100 }]
  ]);

  // 80*0.30 + 90*0.25 + 100*0.25 + 70*0.20 = 24 + 22.5 + 25 + 14 = 85.5
  const score = calculateWeightedEvaluationScore(
    [
      { criterion_ID: 'c1', score: 80 },
      { criterion_ID: 'c2', score: 90 },
      { criterion_ID: 'c3', score: 100 },
      { criterion_ID: 'c4', score: 70 }
    ],
    criteriaById
  );
  assert.equal(score, 85.5);

  assert.throws(
    () => calculateWeightedEvaluationScore([{ criterion_ID: 'c1', score: 120 }], criteriaById),
    (err) => err.status === 400 && err.code === 'INVALID_SCORE_RANGE'
  );
});

test('calculateOverallSupplierScore averages only Finalized evaluations', () => {
  const avg = calculateOverallSupplierScore([
    { status: 'Finalized', totalWeightedScore: 80 },
    { status: 'Finalized', totalWeightedScore: 90 },
    { status: 'Draft', totalWeightedScore: 10 }
  ]);
  assert.equal(avg, 85);
});

test('SupplierApplication and Supplier status transitions reject illegal jumps', () => {
  assert.equal(assertValidApplicationTransition('Draft', 'Submitted'), true);
  assert.equal(assertValidApplicationTransition('AdditionalInformationRequired', 'Submitted'), true);
  assert.throws(
    () => assertValidApplicationTransition('Draft', 'Approved'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );

  assert.equal(assertValidSupplierStatusTransition('Approved', 'Inactive'), true);
  assert.throws(
    () => assertValidSupplierStatusTransition('Rejected', 'Approved'),
    (err) => err.status === 400 && err.code === 'INVALID_STATUS_TRANSITION'
  );
});

test('Cross-supplier access is blocked for Supplier role on supplier records', () => {
  const supplier1Req = { user: new cds.User({ id: 'supplier1', roles: ['Supplier'] }) };
  assert.equal(assertSupplierOwnership(supplier1Req, 'supplier1'), true);
  assert.throws(() => assertSupplierOwnership(supplier1Req, 'supplier2'), (err) => err.status === 403);
});
