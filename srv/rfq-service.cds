using { smartprocure as db } from '../db';

/**
 * Request for Quotation (RFQ) management service.
 * Enforces PR approval prerequisite, Approved-only supplier invitations, and strict Supplier isolation.
 */
@path: '/odata/v4/rfq'
@requires: 'authenticated-user'
service RFQService {

  @(restrict: [
    {
      grant: 'READ',
      to: 'Supplier',
      where: 'exists invitedSuppliers[supplier.user.externalSubjectId = $user] and status in (''Published'', ''Closed'', ''UnderEvaluation'', ''Awarded'')'
    },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: ['Approver', 'Administrator'] }
  ])
  entity RFQs as projection on db.RFQs;

  @(restrict: [
    {
      grant: 'READ',
      to: 'Supplier',
      where: 'exists rfq.invitedSuppliers[supplier.user.externalSubjectId = $user] and rfq.status in (''Published'', ''Closed'', ''UnderEvaluation'', ''Awarded'')'
    },
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: ['Approver', 'Administrator'] }
  ])
  entity RFQItems as projection on db.RFQItems;

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'supplier.user.externalSubjectId = $user' },
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: ['Approver', 'Administrator'] }
  ])
  entity RFQSuppliers as projection on db.RFQSuppliers;

  /**
   * Generates a Draft RFQ and RFQItems from an Approved PurchaseRequisition.
   */
  @requires: ['Approver', 'Administrator']
  action createRFQFromPR(
    purchaseRequisitionId : UUID,
    title : String,
    submissionDeadline : Timestamp,
    description : String
  ) returns RFQs;

  /**
   * Invites Approved suppliers to an open/draft RFQ.
   */
  @requires: ['Approver', 'Administrator']
  action inviteSuppliers(
    rfqId : UUID,
    supplierIds : array of UUID,
    notes : String
  ) returns many RFQSuppliers;

  /**
   * Publishes a Draft RFQ after validating items, invited suppliers, and future deadline.
   */
  @requires: ['Approver', 'Administrator']
  action publishRFQ(rfqId : UUID) returns RFQs;

  /**
   * Closes a Published RFQ so no further quotations are accepted.
   */
  @requires: ['Approver', 'Administrator']
  action closeRFQ(rfqId : UUID) returns RFQs;
}
