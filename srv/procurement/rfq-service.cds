using { smartprocure as db } from '../../db';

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

  type QuoteComparisonRow {
    quoteId               : UUID;
    quoteNumber           : String;
    supplierId            : UUID;
    supplierName          : String;
    supplierScore         : Decimal(5, 2);
    totalQuotedAmount     : Decimal(15, 2);
    currency              : String;
    estimatedDeliveryDays : Integer;
    paymentTerms          : String;
    deliveryTerms         : String;
    status                : String;
    budgetVariance        : Decimal(15, 2);
    budgetVariancePercent : Decimal(7, 2);
  }

  /**
   * Compares submitted supplier quotes for an RFQ against PR estimated budget and supplier scores.
   */
  @requires: ['Approver', 'Administrator']
  function compareQuotes(rfqId : UUID) returns array of QuoteComparisonRow;

  /**
   * Proposes a winning quote and moves the RFQ into UnderEvaluation for ApprovalService decision.
   */
  @requires: ['Approver', 'Administrator']
  action proposeWinningQuote(rfqId : UUID, quoteId : UUID, reason : String) returns RFQs;
}

