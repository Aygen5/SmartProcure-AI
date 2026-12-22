using { smartprocure as db } from '../../db';

/**
 * Supplier quotation submission service.
 * Enforces strict supplier isolation so vendors can only view/manage their own quotes.
 */
@path: '/odata/v4/supplier-quote'
@requires: 'authenticated-user'
service SupplierQuoteService {

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Supplier', where: 'supplier.user.externalSubjectId = $user' },
    { grant: 'READ', to: ['Approver', 'Administrator'] }
  ])
  entity SupplierQuotes as projection on db.SupplierQuotes;

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: 'Supplier', where: 'supplierQuote.supplier.user.externalSubjectId = $user' },
    { grant: 'READ', to: ['Approver', 'Administrator'] }
  ])
  entity SupplierQuoteItems as projection on db.SupplierQuoteItems;

  /**
   * Validates invitation, RFQ deadline, and line totals, then submits a Draft quote.
   */
  @requires: ['Supplier', 'Administrator']
  action submitQuote(quoteId : UUID) returns SupplierQuotes;

  /**
   * Withdraws a supplier's own Draft/Submitted quote with an audit log.
   */
  @requires: ['Supplier', 'Administrator']
  action withdrawQuote(quoteId : UUID, reason : String) returns SupplierQuotes;
}

