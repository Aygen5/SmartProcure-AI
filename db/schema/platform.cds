namespace smartprocure;

using { cuid, managed } from '@sap/cds/common';
using {
  smartprocure.DocumentOwnerEntityType,
  smartprocure.DocumentType,
  smartprocure.DocumentProcessingStatus,
  smartprocure.ApprovalEntityType,
  smartprocure.ApprovalDecision,
  smartprocure.CommentVisibility,
  smartprocure.AIAnalysisScope,
  smartprocure.AIAnalysisStatus,
  smartprocure.LanguageCode,
  smartprocure.NotificationChannel,
  smartprocure.NotificationStatus
} from './common';
using { smartprocure.Users } from './identity';
using { smartprocure.Suppliers, smartprocure.SupplierApplications } from './supplier';
using { smartprocure.RFQs, smartprocure.SupplierQuotes, smartprocure.PurchaseOrders } from './procurement';

/**
 * Centralized document metadata table.
 * Physical PDF binaries are NOT stored in HANA; storageReference points to the future SAP-native storage layer.
 */
entity Documents : cuid, managed {
  ownerEntityType     : DocumentOwnerEntityType not null;
  supplier            : Association to Suppliers;
  supplierApplication : Association to SupplierApplications;
  supplierQuote       : Association to SupplierQuotes;
  purchaseOrder       : Association to PurchaseOrders;
  fileName            : String(255) not null;
  mimeType            : String(120) not null;
  fileSize            : Integer64 not null;
  documentType        : DocumentType not null;
  storageReference    : String(500);
  checksum            : String(128);
  processingStatus    : DocumentProcessingStatus not null default #Uploaded;
  uploadedAt          : Timestamp not null;
  uploadedBy          : Association to Users not null;
}

/**
 * Centralized approval task/decision entity covering SupplierApplications, PRs, QuoteSelections, and POs.
 */
entity Approvals : cuid, managed {
  entityType  : ApprovalEntityType not null;
  entityId    : UUID not null;
  approver    : Association to Users;
  decision    : ApprovalDecision not null default #Pending;
  reason      : String(1000);
  requestedAt : Timestamp not null;
  decidedAt   : Timestamp;
  history     : Association to many ApprovalHistory on history.approval = $self;
}

/**
 * Append-only audit trail of approval decisions and status transitions.
 */
entity ApprovalHistory : cuid {
  approval   : Association to Approvals;
  entityType : ApprovalEntityType not null;
  entityId   : UUID not null;
  fromStatus : String(40);
  toStatus   : String(40) not null;
  actionBy   : Association to Users not null;
  decision   : ApprovalDecision not null;
  reason     : String(1000);
  createdAt  : Timestamp not null;
}

/**
 * Review comments attached to business entities with strict Internal vs SupplierVisible filtering.
 */
entity Comments : cuid {
  entityType  : ApprovalEntityType not null;
  entityId    : UUID not null;
  user        : Association to Users not null;
  commentText : String(2000) not null;
  visibility  : CommentVisibility not null default #Internal;
  createdAt   : Timestamp not null;
}

/**
 * Structured AI document extraction, multi-quote comparison, and price anomaly results.
 * Never replaces human approval decisions.
 */
entity AIAnalyses : cuid {
  analysisScope          : AIAnalysisScope not null;
  entityType             : String(30) not null;
  entityId               : UUID not null;
  document               : Association to Documents;
  rfq                    : Association to RFQs;
  status                 : AIAnalysisStatus not null default #Queued;
  extractedDataJson      : LargeString;
  missingInformationJson : LargeString;
  inconsistenciesJson    : LargeString;
  priceAnomaliesJson     : LargeString;
  riskScore              : Decimal(5, 2);
  riskIndicatorsJson     : LargeString;
  recommendationSummary  : String(2000);
  modelInformation       : String(200);
  promptVersion          : String(50);
  createdAt              : Timestamp not null;
  completedAt            : Timestamp;
}

/**
 * Multi-language notification log and n8n delivery tracking with idempotency protection.
 */
@assert.unique: {
  notificationIdempotency : [idempotencyKey]
}
entity Notifications : cuid {
  user             : Association to Users not null;
  entityType       : String(30);
  entityId         : UUID;
  notificationType : String(60) not null;
  title            : String(200) not null;
  message          : String(2000) not null;
  language         : LanguageCode not null default #TR;
  channel          : NotificationChannel not null default #InApp;
  idempotencyKey   : String(120) not null;
  status           : NotificationStatus not null default #Pending;
  createdAt        : Timestamp not null;
  sentAt           : Timestamp;
}

/**
 * Immutable security and business operation audit log.
 * Passwords, tokens, and secrets must never be written here.
 */
entity AuditLogs : cuid {
  user             : Association to Users;
  userRole         : String(30);
  action           : String(80) not null;
  entityType       : String(50) not null;
  entityId         : UUID;
  oldValuesSummary : String(2000);
  newValuesSummary : String(2000);
  correlationId    : String(100);
  createdAt        : Timestamp not null;
}
