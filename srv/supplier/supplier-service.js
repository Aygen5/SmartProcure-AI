/**
 * CAP service handler for SupplierService.
 * Keeps supplier ownership, application submission, and scoring rules clean and centralized.
 */

const cds = require('@sap/cds');
const { requireAuthenticatedUser, hasRole, APP_ROLES, assertSupplierOwnership } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwForbidden, throwNotFound } = require('../lib/errors');
const {
  assertCriteriaWeightsTotal100,
  calculateWeightedEvaluationScore,
  calculateOverallSupplierScore,
  assertValidApplicationTransition,
  assertValidSupplierStatusTransition
} = require('../lib/supplier-scoring');

module.exports = class SupplierService extends cds.ApplicationService {
  init() {
    const {
      Suppliers,
      SupplierApplications,
      SupplierEvaluationCriteria,
      SupplierEvaluations,
      SupplierEvaluationScores
    } = this.entities;

    this.before(['CREATE', 'UPDATE'], Suppliers, async (req) => {
      const user = requireAuthenticatedUser(req);
      if (hasRole(user, APP_ROLES.SUPPLIER) && !hasRole(user, APP_ROLES.ADMINISTRATOR)) {
        delete req.data.status;
        delete req.data.overallScore;
        delete req.data.lastEvaluatedAt;
      }
    });

    this.before(['CREATE', 'UPDATE'], SupplierApplications, async (req) => {
      const user = requireAuthenticatedUser(req);
      if (hasRole(user, APP_ROLES.SUPPLIER) && !hasRole(user, APP_ROLES.ADMINISTRATOR)) {
        if (req.event === 'CREATE') {
          req.data.status = 'Draft';
        } else if (req.data.status !== undefined) {
          return throwForbidden(req, 'Use submitApplication action to change application status.');
        }
      }
    });

    this.on('submitApplication', async (req) => {
      requireAuthenticatedUser(req);
      const { applicationId } = req.data;
      if (!applicationId) return throwBadRequest(req, 'applicationId is required.');

      const application = await SELECT.one.from(SupplierApplications).where({ ID: applicationId });
      if (!application) return throwNotFound(req, `Application ${applicationId} was not found.`);

      const supplier = await SELECT.one.from(Suppliers).where({ ID: application.supplier_ID });
      if (!supplier) return throwNotFound(req, 'Associated supplier was not found.');

      const ownerUser = await SELECT.one.from('smartprocure.Users').where({ ID: supplier.user_ID });
      assertSupplierOwnership(req, ownerUser?.externalSubjectId);

      if (!supplier.companyName || !supplier.taxNumber) {
        return throwBadRequest(req, 'Supplier companyName and taxNumber are required before submission.');
      }

      assertValidApplicationTransition(application.status, 'Submitted', req);

      const submittedAt = new Date().toISOString();
      await UPDATE(SupplierApplications).set({ status: 'Submitted', submittedAt }).where({ ID: applicationId });

      await recordAuditLog({
        req,
        action: 'SUPPLIER_APPLICATION_SUBMITTED',
        entityType: 'SupplierApplications',
        entityId: applicationId,
        oldValues: { status: application.status },
        newValues: { status: 'Submitted', submittedAt }
      });

      return SELECT.one.from(SupplierApplications).where({ ID: applicationId });
    });

    this.on('setSupplierStatus', async (req) => {
      requireAuthenticatedUser(req);
      const { supplierId, status, reason } = req.data;
      if (!supplierId || !status) return throwBadRequest(req, 'supplierId and status are required.');

      const supplier = await SELECT.one.from(Suppliers).where({ ID: supplierId });
      if (!supplier) return throwNotFound(req, `Supplier ${supplierId} was not found.`);

      assertValidSupplierStatusTransition(supplier.status, status, req);

      await UPDATE(Suppliers).set({ status }).where({ ID: supplierId });

      await recordAuditLog({
        req,
        action: 'SUPPLIER_STATUS_CHANGED',
        entityType: 'Suppliers',
        entityId: supplierId,
        oldValues: { status: supplier.status },
        newValues: { status, reason: reason || null }
      });

      return SELECT.one.from(Suppliers).where({ ID: supplierId });
    });

    this.on('validateCriteriaWeights', async (req) => {
      requireAuthenticatedUser(req);
      const criteria = await SELECT.from(SupplierEvaluationCriteria);
      const totalWeight = assertCriteriaWeightsTotal100(criteria, req);
      return { totalWeight, isValid: true };
    });

    this.on('finalizeEvaluation', async (req) => {
      requireAuthenticatedUser(req);
      const { evaluationId } = req.data;
      if (!evaluationId) return throwBadRequest(req, 'evaluationId is required.');

      const evaluation = await SELECT.one.from(SupplierEvaluations).where({ ID: evaluationId });
      if (!evaluation) return throwNotFound(req, `Evaluation ${evaluationId} was not found.`);
      if (evaluation.status === 'Finalized') {
        return throwBadRequest(req, 'Evaluation is already finalized.', 'ALREADY_FINALIZED');
      }

      const criteriaList = await SELECT.from(SupplierEvaluationCriteria).where({ isActive: true });
      assertCriteriaWeightsTotal100(criteriaList, req);
      const criteriaById = new Map(criteriaList.map((c) => [c.ID, c]));

      const scores = await SELECT.from(SupplierEvaluationScores).where({ evaluation_ID: evaluationId });
      const totalWeightedScore = calculateWeightedEvaluationScore(scores, criteriaById, req);
      const evaluatedAt = new Date().toISOString();

      await UPDATE(SupplierEvaluations)
        .set({ totalWeightedScore, status: 'Finalized', evaluatedAt })
        .where({ ID: evaluationId });

      const finalizedEvaluations = await SELECT.from(SupplierEvaluations).where({
        supplier_ID: evaluation.supplier_ID,
        status: 'Finalized'
      });
      const overallScore = calculateOverallSupplierScore(finalizedEvaluations);

      await UPDATE(Suppliers)
        .set({ overallScore, lastEvaluatedAt: evaluatedAt })
        .where({ ID: evaluation.supplier_ID });

      await recordAuditLog({
        req,
        action: 'SUPPLIER_EVALUATION_FINALIZED',
        entityType: 'SupplierEvaluations',
        entityId: evaluationId,
        newValues: { totalWeightedScore, overallScore }
      });

      return SELECT.one.from(SupplierEvaluations).where({ ID: evaluationId });
    });

    return super.init();
  }
};
