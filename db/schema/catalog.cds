namespace smartprocure;

using { cuid, managed } from '@sap/cds/common';
using { smartprocure.CatalogItemBase } from './common';

/**
 * Hierarchical classification shared by suppliers, products, and services.
 */
@assert.unique: {
  categoryCode : [code]
}
entity Categories : cuid, managed {
  parentCategory : Association to Categories;
  subCategories  : Association to many Categories on subCategories.parentCategory = $self;
  code           : String(40) not null;
  name           : String(150) not null;
  description    : String(500);
  isActive       : Boolean not null default true;
}

/**
 * Standardized purchasable physical/digital products.
 */
@assert.unique: {
  productSku : [sku]
}
entity Products : CatalogItemBase {
  category           : Association to Categories not null;
  sku                : String(60) not null;
  unitOfMeasure      : String(20) not null;
  referenceUnitPrice : Decimal(15, 2) not null default 0;
  leadTimeDays       : Integer;
}

/**
 * Standardized purchasable services with billing unit and SLA definition.
 */
@assert.unique: {
  serviceCodeUnique : [serviceCode]
}
entity Services : CatalogItemBase {
  category       : Association to Categories not null;
  serviceCode    : String(60) not null;
  billingUnit    : String(30) not null;
  referenceRate  : Decimal(15, 2) not null default 0;
  slaDescription : String(500);
}
