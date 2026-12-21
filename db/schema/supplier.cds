namespace smartprocure;

using { cuid, managed, Country } from '@sap/cds/common';
using {
  smartprocure.SupplierStatus,
  smartprocure.ApplicationType,
  smartprocure.SupplierApplicationStatus,
  smartprocure.EvaluationStatus
} from './common';
using { smartprocure.Users } from './identity';
using { smartprocure.Categories } from './catalog';

/**
 * Master supplier record representing company profile, operational status, and summary score.
 */
@assert.unique: {
  supplierCodeUnique : [supplierCode],
  taxCountryUnique   : [taxNumber, country]
}
entity Suppliers : cuid, managed {
  user            : Association to Users not null;
  supplierCode    : String(40) not null;
  companyName     : String(200) not null;
  taxNumber       : String(50) not null;
  address         : String(500);
  country         : Country not null;
  website         : String(255);
  status          : SupplierStatus not null default #Pending;
  overallScore    : Decimal(5, 2);
  lastEvaluatedAt : Timestamp;
  contacts        : Composition of many SupplierContacts on contacts.supplier = $self;
  categories      : Composition of many SupplierCategories on categories.supplier = $self;
  applications    : Association to many SupplierApplications on applications.supplier = $self;
  evaluations     : Association to many SupplierEvaluations on evaluations.supplier = $self;
}

/**
 * Supplier onboarding or requalification application lifecycle.
 */
@assert.unique: {
  applicationNumberUnique : [applicationNumber]
}
entity SupplierApplications : cuid, managed {
  supplier         : Association to Suppliers not null;
  applicationNumber : String(40) not null;
  applicationType  : ApplicationType not null default #Onboarding;
  status           : SupplierApplicationStatus not null default #Draft;
  submittedAt      : Timestamp;
  assignedApprover : Association to Users;
  summaryNotes     : String(2000);
}

/**
 * Authorized contact persons belonging to a supplier.
 */
entity SupplierContacts : cuid, managed {
  supplier  : Association to Suppliers not null;
  fullName  : String(150) not null;
  title     : String(100);
  email     : String(255) not null;
  phone     : String(40);
  isPrimary : Boolean not null default false;
  isActive  : Boolean not null default true;
}

/**
 * Mapping of supplier capabilities to product/service categories.
 */
@assert.unique: {
  supplierCategoryPair : [supplier, category]
}
entity SupplierCategories : cuid {
  supplier   : Association to Suppliers not null;
  category   : Association to Categories not null;
  isVerified : Boolean not null default false;
}

/**
 * Configurable evaluation criteria and weights (active weights must total 100%).
 */
@assert.unique: {
  criterionCodeUnique : [code]
}
entity SupplierEvaluationCriteria : cuid, managed {
  code          : String(30) not null;
  name          : String(120) not null;
  description   : String(500);
  weightPercent : Decimal(5, 2) not null;
  maxScore      : Integer not null default 100;
  isActive      : Boolean not null default true;
}

/**
 * Supplier performance evaluation record (optionally linked to a completed Purchase Order).
 */
entity SupplierEvaluations : cuid, managed {
  supplier           : Association to Suppliers not null;
  evaluator          : Association to Users not null;
  evaluationPeriod   : String(40);
  totalWeightedScore : Decimal(5, 2);
  summaryComment     : String(1000);
  status             : EvaluationStatus not null default #Draft;
  evaluatedAt        : Timestamp;
  scores             : Composition of many SupplierEvaluationScores on scores.evaluation = $self;
}

/**
 * Individual criterion score lines for a supplier evaluation.
 */
@assert.unique: {
  evaluationCriterionPair : [evaluation, criterion]
}
entity SupplierEvaluationScores : cuid {
  evaluation : Association to SupplierEvaluations not null;
  criterion  : Association to SupplierEvaluationCriteria not null;
  score      : Decimal(5, 2) not null;
  notes      : String(500);
}
