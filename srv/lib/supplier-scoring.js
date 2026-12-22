/**
 * Pure supplier scoring and status-transition helpers.
 * Keeps business rules DB-independent, easy to read, and unit-testable.
 */

const { throwBadRequest } = require('./errors');

const APPLICATION_TRANSITIONS = Object.freeze({
  Draft: ['Submitted', 'Cancelled'],
  Submitted: ['UnderReview', 'Cancelled'],
  UnderReview: ['Approved', 'Rejected', 'AdditionalInformationRequired'],
  AdditionalInformationRequired: ['Submitted', 'UnderReview', 'Cancelled'],
  Approved: [],
  Rejected: [],
  Cancelled: []
});

const SUPPLIER_STATUS_TRANSITIONS = Object.freeze({
  Pending: ['Approved', 'Rejected', 'Inactive'],
  Approved: ['Inactive'],
  Inactive: ['Approved'],
  Rejected: []
});

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Validates that active evaluation criteria weights are positive and sum to 100%.
 */
function assertCriteriaWeightsTotal100(criteriaList, req = null) {
  const active = (criteriaList || []).filter((c) => c.isActive !== false);
  if (active.length === 0) {
    return throwBadRequest(req, 'At least one active evaluation criterion is required.', 'INVALID_CRITERIA_WEIGHTS');
  }

  let sum = 0;
  for (const item of active) {
    const weight = Number(item.weightPercent);
    if (Number.isNaN(weight) || weight <= 0) {
      return throwBadRequest(req, `Criterion "${item.code || item.name}" weight must be greater than 0.`, 'INVALID_CRITERIA_WEIGHTS');
    }
    sum += weight;
  }

  if (Math.abs(sum - 100) > 0.01) {
    return throwBadRequest(
      req,
      `Active evaluation criteria weights must total 100%. Current total: ${round2(sum)}%.`,
      'INVALID_CRITERIA_WEIGHTS'
    );
  }

  return round2(sum);
}

/**
 * Computes weighted score (0..100) from criterion score entries and criteria definitions.
 */
function calculateWeightedEvaluationScore(scoreEntries, criteriaById, req = null) {
  if (!Array.isArray(scoreEntries) || scoreEntries.length === 0) {
    return throwBadRequest(req, 'At least one criterion score is required to finalize an evaluation.', 'MISSING_SCORES');
  }

  let total = 0;
  for (const entry of scoreEntries) {
    const criterionId = entry.criterion_ID || entry.criterionId;
    const criterion = criteriaById.get(criterionId);
    if (!criterion) {
      return throwBadRequest(req, `Unknown evaluation criterion: ${criterionId}`, 'UNKNOWN_CRITERION');
    }

    const maxScore = Number(criterion.maxScore || 100);
    const rawScore = Number(entry.score);
    if (Number.isNaN(rawScore) || rawScore < 0 || rawScore > maxScore) {
      return throwBadRequest(
        req,
        `Score for "${criterion.code || criterion.name}" must be between 0 and ${maxScore}.`,
        'INVALID_SCORE_RANGE'
      );
    }

    const normalized = (rawScore / maxScore) * 100;
    total += normalized * (Number(criterion.weightPercent) / 100);
  }

  return round2(total);
}

/**
 * Averages finalized evaluation scores into a single supplier overallScore.
 */
function calculateOverallSupplierScore(finalizedEvaluations) {
  const valid = (finalizedEvaluations || []).filter(
    (e) => e.status === 'Finalized' && e.totalWeightedScore !== null && e.totalWeightedScore !== undefined
  );
  if (valid.length === 0) return null;

  const sum = valid.reduce((acc, e) => acc + Number(e.totalWeightedScore), 0);
  return round2(sum / valid.length);
}

function assertValidApplicationTransition(fromStatus, toStatus, req = null) {
  const allowed = APPLICATION_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid SupplierApplication transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

function assertValidSupplierStatusTransition(fromStatus, toStatus, req = null) {
  const allowed = SUPPLIER_STATUS_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) {
    return throwBadRequest(
      req,
      `Invalid Supplier status transition from "${fromStatus}" to "${toStatus}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }
  return true;
}

module.exports = {
  APPLICATION_TRANSITIONS,
  SUPPLIER_STATUS_TRANSITIONS,
  assertCriteriaWeightsTotal100,
  calculateWeightedEvaluationScore,
  calculateOverallSupplierScore,
  assertValidApplicationTransition,
  assertValidSupplierStatusTransition
};
