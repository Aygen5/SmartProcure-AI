/**
 * CAP service handler for ProductCatalogService.
 * Validates category hierarchy, non-negative prices/lead times, and records audit logs.
 */

const cds = require('@sap/cds');
const { requireAuthenticatedUser } = require('../lib/auth-helpers');
const { recordAuditLog } = require('../lib/audit-logger');
const {
  assertNoCategoryCycle,
  assertNonNegativeAmount,
  assertRequiredCode
} = require('../lib/catalog-validators');

module.exports = class ProductCatalogService extends cds.ApplicationService {
  init() {
    const { Categories, Products, Services } = this.entities;

    const loadParentId = async (categoryId) => {
      const row = await SELECT.one.from(Categories).columns('parentCategory_ID').where({ ID: categoryId });
      return row ? row.parentCategory_ID : null;
    };

    this.before(['CREATE', 'UPDATE'], Categories, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      if (req.event === 'CREATE') {
        assertRequiredCode(data.code, 'Category code', req);
      }
      const categoryId = data.ID || req.params?.[0]?.ID || null;
      if (data.parentCategory_ID !== undefined) {
        await assertNoCategoryCycle(categoryId, data.parentCategory_ID, loadParentId, req);
      }
    });

    this.before(['CREATE', 'UPDATE'], Products, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      if (req.event === 'CREATE') {
        assertRequiredCode(data.sku, 'Product SKU', req);
      }
      assertNonNegativeAmount(data.referenceUnitPrice, 'Reference unit price', req);
      assertNonNegativeAmount(data.leadTimeDays, 'Lead time days', req);
    });

    this.before(['CREATE', 'UPDATE'], Services, async (req) => {
      requireAuthenticatedUser(req);
      const data = req.data;
      if (req.event === 'CREATE') {
        assertRequiredCode(data.serviceCode, 'Service code', req);
      }
      assertNonNegativeAmount(data.referenceRate, 'Reference rate', req);
    });

    this.after(['CREATE', 'UPDATE'], [Categories, Products, Services], async (data, req) => {
      const record = Array.isArray(data) ? data[0] : data;
      await recordAuditLog({
        req,
        action: `CATALOG_${req.event}`,
        entityType: req.target?.name || 'Catalog',
        entityId: record?.ID || req.data?.ID || null,
        newValues: req.data
      });
    });

    return super.init();
  }
};
