namespace smartprocure;

using { cuid, managed, Currency } from '@sap/cds/common';
using {
  smartprocure.ItemType,
  smartprocure.PurchaseRequisitionStatus,
  smartprocure.RFQStatus,
  smartprocure.RFQInvitationStatus,
  smartprocure.SupplierQuoteStatus,
  smartprocure.PurchaseOrderStatus
} from './common';
using { smartprocure.Users } from './identity';
using { smartprocure.Categories, smartprocure.Products, smartprocure.Services } from './catalog';
using { smartprocure.Suppliers, smartprocure.SupplierEvaluations } from './supplier';

/**
 * Internal procurement demand (Purchase Requisition) header.
 */
@assert.unique: {
  prNumberUnique : [prNumber]
}
entity PurchaseRequisitions : cuid, managed {
  prNumber             : String(40) not null;
  requester            : Association to Users not null;
  title                : String(200) not null;
  justification        : String(1000);
  department           : String(100);
  estimatedTotalAmount : Decimal(15, 2) not null default 0;
  currency             : Currency;
  requiredDeliveryDate : Date not null;
  status               : PurchaseRequisitionStatus not null default #Draft;
  assignedApprover     : Association to Users;
  submittedAt          : Timestamp;
  items                : Composition of many PurchaseRequisitionItems on items.purchaseRequisition = $self;
}

/**
 * Line items belonging to a Purchase Requisition.
 */
@assert.unique: {
  prLineUnique : [purchaseRequisition, lineNumber]
}
entity PurchaseRequisitionItems : cuid {
  purchaseRequisition  : Association to PurchaseRequisitions not null;
  lineNumber           : Integer not null;
  itemType             : ItemType not null;
  product              : Association to Products;
  service              : Association to Services;
  category             : Association to Categories not null;
  description          : String(500) not null;
  quantity             : Decimal(15, 3) not null;
  unitOfMeasure        : String(20) not null;
  estimatedUnitPrice   : Decimal(15, 2) not null default 0;
  estimatedLineTotal   : Decimal(15, 2) not null default 0;
  requiredDeliveryDate : Date;
}

/**
 * Request for Quotation (RFQ) generated from an approved Purchase Requisition.
 */
@assert.unique: {
  rfqNumberUnique : [rfqNumber]
}
entity RFQs : cuid, managed {
  rfqNumber           : String(40) not null;
  purchaseRequisition : Association to PurchaseRequisitions not null;
  title               : String(200) not null;
  description         : String(1000);
  currency            : Currency;
  submissionDeadline  : Timestamp not null;
  status              : RFQStatus not null default #Draft;
  creator             : Association to Users not null;
  awardedQuote        : Association to SupplierQuotes;
  items               : Composition of many RFQItems on items.rfq = $self;
  invitedSuppliers    : Composition of many RFQSuppliers on invitedSuppliers.rfq = $self;
  quotes              : Association to many SupplierQuotes on quotes.rfq = $self;
}

/**
 * Line items requested in an RFQ, traceable back to PR items.
 */
@assert.unique: {
  rfqLineUnique : [rfq, lineNumber]
}
entity RFQItems : cuid {
  rfq                     : Association to RFQs not null;
  purchaseRequisitionItem : Association to PurchaseRequisitionItems;
  lineNumber              : Integer not null;
  itemType                : ItemType not null;
  product                 : Association to Products;
  service                 : Association to Services;
  description             : String(500) not null;
  quantity                : Decimal(15, 3) not null;
  unitOfMeasure           : String(20) not null;
  targetDeliveryDate      : Date;
}

/**
 * Approved suppliers invited to submit quotations for a specific RFQ.
 */
@assert.unique: {
  rfqSupplierPair : [rfq, supplier]
}
entity RFQSuppliers : cuid {
  rfq              : Association to RFQs not null;
  supplier         : Association to Suppliers not null;
  invitedAt        : Timestamp not null;
  invitationStatus : RFQInvitationStatus not null default #Invited;
  notes            : String(500);
}

/**
 * Vendor quotation submitted by an invited supplier for an RFQ.
 */
@assert.unique: {
  quoteNumberUnique : [quoteNumber]
}
entity SupplierQuotes : cuid, managed {
  quoteNumber           : String(40) not null;
  rfq                   : Association to RFQs not null;
  supplier              : Association to Suppliers not null;
  currency              : Currency;
  totalQuotedAmount     : Decimal(15, 2) not null default 0;
  paymentTerms          : String(200);
  deliveryTerms         : String(200);
  estimatedDeliveryDays : Integer;
  validUntil            : Date;
  status                : SupplierQuoteStatus not null default #Draft;
  submittedAt           : Timestamp;
  items                 : Composition of many SupplierQuoteItems on items.supplierQuote = $self;
}

/**
 * Individual quoted line items corresponding to RFQ items.
 */
@assert.unique: {
  quoteLineUnique : [supplierQuote, lineNumber]
}
entity SupplierQuoteItems : cuid {
  supplierQuote   : Association to SupplierQuotes not null;
  rfqItem         : Association to RFQItems not null;
  lineNumber      : Integer not null;
  offeredQuantity : Decimal(15, 3) not null;
  unitOfMeasure   : String(20) not null;
  unitPrice       : Decimal(15, 2) not null;
  lineTotal       : Decimal(15, 2) not null;
  deliveryDate    : Date;
  notes           : String(500);
}

/**
 * Formal Purchase Order created from an approved supplier quotation.
 */
@assert.unique: {
  poNumberUnique : [poNumber]
}
entity PurchaseOrders : cuid, managed {
  poNumber             : String(40) not null;
  supplier             : Association to Suppliers not null;
  purchaseRequisition  : Association to PurchaseRequisitions;
  rfq                  : Association to RFQs;
  supplierQuote        : Association to SupplierQuotes;
  creator              : Association to Users not null;
  assignedApprover     : Association to Users;
  currency             : Currency;
  totalAmount          : Decimal(15, 2) not null default 0;
  paymentTerms         : String(200);
  deliveryAddress      : String(500);
  expectedDeliveryDate : Date;
  actualDeliveryDate   : Date;
  status               : PurchaseOrderStatus not null default #Draft;
  issuedAt             : Timestamp;
  items                : Composition of many PurchaseOrderItems on items.purchaseOrder = $self;
}

/**
 * Purchase Order line items tracking ordered and received quantities.
 */
@assert.unique: {
  poLineUnique : [purchaseOrder, lineNumber]
}
entity PurchaseOrderItems : cuid {
  purchaseOrder     : Association to PurchaseOrders not null;
  supplierQuoteItem : Association to SupplierQuoteItems;
  lineNumber        : Integer not null;
  itemType          : ItemType not null;
  product           : Association to Products;
  service           : Association to Services;
  description       : String(500) not null;
  quantity          : Decimal(15, 3) not null;
  unitOfMeasure     : String(20) not null;
  unitPrice         : Decimal(15, 2) not null;
  lineTotal         : Decimal(15, 2) not null;
  receivedQuantity  : Decimal(15, 3) not null default 0;
}

/**
 * Link supplier performance evaluations back to specific Purchase Orders without circular file imports.
 */
extend entity SupplierEvaluations with {
  purchaseOrder : Association to PurchaseOrders;
}
