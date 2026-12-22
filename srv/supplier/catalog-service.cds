using { smartprocure as db } from '../../db';

/**
 * Master data catalog service for Categories, Products, and Services.
 */
@path: '/odata/v4/catalog'
@requires: 'authenticated-user'
service ProductCatalogService {

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'isActive = true' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Categories as projection on db.Categories;

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'isActive = true' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Products as projection on db.Products;

  @(restrict: [
    { grant: 'READ', to: 'Supplier', where: 'isActive = true' },
    { grant: 'READ', to: 'Approver' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Services as projection on db.Services;
}
