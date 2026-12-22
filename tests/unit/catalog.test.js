const test = require('node:test');
const assert = require('node:assert/strict');

const {
  assertNoCategoryCycle,
  assertNonNegativeAmount,
  assertRequiredCode
} = require('../../srv/lib/catalog-validators');

test('assertNoCategoryCycle rejects self-parenting and multi-hop cycles', async () => {
  const parents = new Map([
    ['cat-b', 'cat-a'],
    ['cat-c', 'cat-b']
  ]);
  const getParentId = async (id) => parents.get(id) || null;

  await assert.rejects(
    () => assertNoCategoryCycle('cat-a', 'cat-a', getParentId),
    (err) => err.status === 400 && err.code === 'CATEGORY_CYCLE'
  );

  // Making cat-a's parent cat-c creates cat-a -> cat-c -> cat-b -> cat-a
  await assert.rejects(
    () => assertNoCategoryCycle('cat-a', 'cat-c', getParentId),
    (err) => err.status === 400 && err.code === 'CATEGORY_CYCLE'
  );

  // Valid non-cyclic parent
  assert.equal(await assertNoCategoryCycle('cat-d', 'cat-c', getParentId), true);
});

test('assertNonNegativeAmount rejects negative prices and lead times', () => {
  assert.equal(assertNonNegativeAmount(0, 'Reference unit price'), true);
  assert.equal(assertNonNegativeAmount(125.5, 'Reference unit price'), true);
  assert.throws(
    () => assertNonNegativeAmount(-10, 'Reference unit price'),
    (err) => err.status === 400 && err.code === 'INVALID_AMOUNT'
  );
  assert.throws(
    () => assertNonNegativeAmount(-1, 'Lead time days'),
    (err) => err.status === 400 && err.code === 'INVALID_AMOUNT'
  );
});

test('assertRequiredCode rejects blank SKU or category codes', () => {
  assert.equal(assertRequiredCode('SKU-1001', 'Product SKU'), true);
  assert.throws(
    () => assertRequiredCode('   ', 'Product SKU'),
    (err) => err.status === 400 && err.code === 'REQUIRED_FIELD'
  );
});
