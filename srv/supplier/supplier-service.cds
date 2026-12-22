using { smartprocure as db } from '../../db';

/**
 * Supplier lifecycle, onboarding application, and performance evaluation service.
 */
@path: '/odata/v4/supplier'
@requires: 'authenticated-user'
service SupplierService {

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Supplier', where: 'user.externalSubjectId = $user' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Suppliers as projection on db.Suppliers;

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: 'Supplier', where: 'supplier.user.externalSubjectId = $user' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity SupplierContacts as projection on db.SupplierContacts;

  @(restrict: [
    { grant: ['READ', 'CREATE', 'DELETE'], to: 'Supplier', where: 'supplier.user.externalSubjectId = $user' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: 'Administrator' }
  ])
  entity SupplierCategories as projection on db.SupplierCategories;

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Supplier', where: 'supplier.user.externalSubjectId = $user' },
    { grant: 'READ', to: 'Approver', where: 'assignedApprover.externalSubjectId = $user' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity SupplierApplications as projection on db.SupplierApplications;

  @(restrict: [
    { grant: 'READ', to: 'authenticated-user' },
    { grant: ['CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity SupplierEvaluationCriteria as projection on db.SupplierEvaluationCriteria;

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'supplier.user.externalSubjectId = $user and status = ''Finalized''' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Approver' },
    { grant: 'READ', to: 'Administrator' }
  ])
  entity SupplierEvaluations as projection on db.SupplierEvaluations;

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'evaluation.supplier.user.externalSubjectId = $user and evaluation.status = ''Finalized''' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Approver' },
    { grant: 'READ', to: 'Administrator' }
  ])
  entity SupplierEvaluationScores as projection on db.SupplierEvaluationScores;

  type CriteriaValidationResult {
    totalWeight : Decimal(5, 2);
    isValid     : Boolean;
  }

  /**
   * Submits a supplier application after validating mandatory profile and status transition.
   */
  @requires: ['Supplier', 'Administrator']
  action submitApplication(applicationId : UUID) returns SupplierApplications;

  /**
   * Changes operational supplier status (e.g., setting Inactive) with audit trail.
   */
  @requires: 'Administrator'
  action setSupplierStatus(supplierId : UUID, status : String, reason : String) returns Suppliers;

  /**
   * Verifies that active evaluation criteria weights total 100%.
   */
  @requires: 'Administrator'
  function validateCriteriaWeights() returns CriteriaValidationResult;

  /**
   * Finalizes a supplier evaluation, computes weighted score, and updates Suppliers.overallScore.
   */
  @requires: ['Approver', 'Administrator']
  action finalizeEvaluation(evaluationId : UUID) returns SupplierEvaluations;
}
