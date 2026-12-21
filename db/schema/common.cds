namespace smartprocure;

using { cuid, managed, Currency } from '@sap/cds/common';

// ============================================================================
// Reusable Types & Enumerations
// ============================================================================

type RoleCode : String(30) enum {
  Supplier;
  Approver;
  Administrator;
};

type SupplierStatus : String(30) enum {
  Pending;
  Approved;
  Rejected;
  Inactive;
};

type ApplicationType : String(30) enum {
  Onboarding;
  Requalification;
};

type SupplierApplicationStatus : String(40) enum {
  Draft;
  Submitted;
  UnderReview;
  AdditionalInformationRequired;
  Approved;
  Rejected;
  Cancelled;
};

type EvaluationStatus : String(20) enum {
  Draft;
  Finalized;
};

type ItemType : String(20) enum {
  Product;
  Service;
};

type PurchaseRequisitionStatus : String(40) enum {
  Draft;
  Submitted;
  UnderReview;
  AdditionalInformationRequired;
  Approved;
  RFQCreated;
  Fulfilled;
  Closed;
  Rejected;
  Cancelled;
};

type RFQStatus : String(30) enum {
  Draft;
  Published;
  Closed;
  UnderEvaluation;
  Awarded;
  Cancelled;
};

type RFQInvitationStatus : String(20) enum {
  Invited;
  Viewed;
  Quoted;
  Declined;
  Expired;
};

type SupplierQuoteStatus : String(30) enum {
  Draft;
  Submitted;
  UnderEvaluation;
  Selected;
  NotSelected;
  Withdrawn;
};

type PurchaseOrderStatus : String(30) enum {
  Draft;
  PendingApproval;
  Approved;
  Issued;
  PartiallyDelivered;
  Delivered;
  Completed;
  Rejected;
  Cancelled;
};

type DocumentOwnerEntityType : String(30) enum {
  Supplier;
  SupplierApplication;
  SupplierQuote;
  PurchaseOrder;
};

type DocumentType : String(40) enum {
  TaxCertificate;
  TradeRegistry;
  QualityCertificate;
  QuotationPDF;
  Other;
};

type DocumentProcessingStatus : String(20) enum {
  Uploaded;
  Extracted;
  Analyzed;
  Failed;
};

type ApprovalEntityType : String(30) enum {
  SupplierApplication;
  PurchaseRequisition;
  QuoteSelection;
  PurchaseOrder;
};

type ApprovalDecision : String(40) enum {
  Pending;
  Approved;
  Rejected;
  AdditionalInformationRequired;
};

type CommentVisibility : String(20) enum {
  Internal;
  SupplierVisible;
};

type AIAnalysisScope : String(30) enum {
  SupplierDocument;
  QuoteDocument;
  RFQComparison;
};

type AIAnalysisStatus : String(25) enum {
  Queued;
  Completed;
  Failed;
  ValidationError;
};

type LanguageCode : String(5) enum {
  TR;
  EN;
  DE;
};

type NotificationChannel : String(20) enum {
  InApp;
  Email;
  Webhook;
};

type NotificationStatus : String(20) enum {
  Pending;
  Sent;
  Failed;
};

// ============================================================================
// Reusable Aspects
// ============================================================================

/**
 * Shared base structure for standard catalog items (Products & Services).
 */
aspect CatalogItemBase : cuid, managed {
  name        : String(150) not null;
  description : String(1000);
  currency    : Currency;
  isActive    : Boolean not null default true;
}
