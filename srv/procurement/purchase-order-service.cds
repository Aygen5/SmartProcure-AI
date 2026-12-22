using { smartprocure as db } from '../../db';

/**
 * Purchase Order (PO) lifecycle service.
 * Suppliers only see Issued or later POs belonging to them; approvals are finalized via ApprovalService.
 */
@path: '/odata/v4/purchase-order'
@requires: 'authenticated-user'
service PurchaseOrderService {

  @(restrict: [
    {
      grant: 'READ',
      to: 'Supplier',
      where: 'supplier.user.externalSubjectId = $user and status in (''Issued'', ''PartiallyDelivered'', ''Delivered'', ''Completed'')'
    },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: ['Approver', 'Administrator'] }
  ])
  entity PurchaseOrders as projection on db.PurchaseOrders;

  @(restrict: [
    {
      grant: 'READ',
      to: 'Supplier',
      where: 'purchaseOrder.supplier.user.externalSubjectId = $user and purchaseOrder.status in (''Issued'', ''PartiallyDelivered'', ''Delivered'', ''Completed'')'
    },
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: ['Approver', 'Administrator'] }
  ])
  entity PurchaseOrderItems as projection on db.PurchaseOrderItems;

  type DeliveryLineInput {
    poItemId      : UUID;
    receivedDelta : Decimal(15, 3);
  }

  /**
   * Generates a Draft PurchaseOrder and items from a Selected SupplierQuote.
   */
  @requires: ['Approver', 'Administrator']
  action createPOFromQuote(
    quoteId : UUID,
    deliveryAddress : String,
    expectedDeliveryDate : Date
  ) returns PurchaseOrders;

  /**
   * Submits a Draft PO into PendingApproval status.
   */
  @requires: ['Approver', 'Administrator']
  action submitPOForApproval(purchaseOrderId : UUID) returns PurchaseOrders;

  /**
   * Issues an Approved PO to the supplier.
   */
  @requires: ['Approver', 'Administrator']
  action issuePO(purchaseOrderId : UUID) returns PurchaseOrders;

  /**
   * Records received quantities and updates PO status to PartiallyDelivered or Delivered.
   */
  @requires: ['Approver', 'Administrator']
  action recordDelivery(
    purchaseOrderId : UUID,
    deliveries : array of DeliveryLineInput
  ) returns PurchaseOrders;

  /**
   * Marks a Delivered PO as Completed (ready for post-PO supplier evaluation).
   */
  @requires: ['Approver', 'Administrator']
  action completePO(purchaseOrderId : UUID) returns PurchaseOrders;
}

