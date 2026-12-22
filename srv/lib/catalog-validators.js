/**
 * Pure validation helpers for ProductCatalogService.
 * Kept DB-independent so rules are easily unit-tested and reused cleanly.
 */

const { throwBadRequest } = require('./errors');

/**
 * Ensures category parent links do not form self-references or ancestor cycles.
 * @param {string|null} categoryId
 * @param {string|null} parentCategoryId
 * @param {function(string): Promise<string|null>} getParentId
 * @param {object} [req]
 */
async function assertNoCategoryCycle(categoryId, parentCategoryId, getParentId, req = null) {
  if (!parentCategoryId) return true;

  if (categoryId && categoryId === parentCategoryId) {
    return throwBadRequest(req, 'A category cannot be its own parent.', 'CATEGORY_CYCLE');
  }

  const visited = new Set(categoryId ? [categoryId] : []);
  let currentId = parentCategoryId;
  let depth = 0;

  while (currentId && depth < 50) {
    if (visited.has(currentId)) {
      return throwBadRequest(req, 'Circular category hierarchy detected.', 'CATEGORY_CYCLE');
    }
    visited.add(currentId);
    currentId = await getParentId(currentId);
    depth += 1;
  }

  return true;
}

function assertNonNegativeAmount(value, fieldLabel = 'Price', req = null) {
  if (value === undefined || value === null) return true;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    return throwBadRequest(req, `${fieldLabel} cannot be negative.`, 'INVALID_AMOUNT');
  }
  return true;
}

function assertRequiredCode(code, fieldLabel = 'Code', req = null) {
  if (!code || typeof code !== 'string' || !code.trim()) {
    return throwBadRequest(req, `${fieldLabel} is required.`, 'REQUIRED_FIELD');
  }
  return true;
}

module.exports = {
  assertNoCategoryCycle,
  assertNonNegativeAmount,
  assertRequiredCode
};
