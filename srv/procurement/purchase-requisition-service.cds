using { smartprocure as db } from '../../db';

/**
 * Internal Purchase Requisition (PR) lifecycle service.
 * Suppliers do not have access to internal procurement demands.
 */
@path: '/odata/v4/purchase-requisition'
@requires: ['Approver', 'Administrator']
service PurchaseRequisitionService {

  entity PurchaseRequisitions as projection on db.PurchaseRequisitions;
  entity PurchaseRequisitionItems as projection on db.PurchaseRequisitionItems;

  /**
   * Validates items, recalculates totals, and submits a Draft/AdditionalInfo PR for approval.
   */
  action submitRequisition(requisitionId : UUID) returns PurchaseRequisitions;

  /**
   * Cancels an open Purchase Requisition with an audit trail.
   */
  action cancelRequisition(requisitionId : UUID, reason : String) returns PurchaseRequisitions;
}
