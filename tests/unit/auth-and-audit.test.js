const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cds = require('@sap/cds');

const {
  APP_ROLES,
  requireAuthenticatedUser,
  getUserRoles,
  assertSupplierOwnership,
  assertApproverAssignment,
  assertSegregationOfDuties
} = require('../../srv/lib/auth-helpers');

const {
  getOrCreateCorrelationId,
  sanitizeAuditValue,
  buildAuditEntry,
  recordAuditLog
} = require('../../srv/lib/audit-logger');

function makeUser(id, roles) {
  return new cds.User({ id, roles });
}

function makeReq(user, headers = {}) {
  return { user, headers };
}

test('requireAuthenticatedUser rejects anonymous or missing user', () => {
  assert.throws(() => requireAuthenticatedUser(makeReq(null)), (err) => err.status === 401);
  assert.throws(
    () => requireAuthenticatedUser(makeReq(new cds.User({ id: 'anonymous', roles: [] }))),
    (err) => err.status === 401
  );
});

test('Supplier ownership enforces strict cross-supplier isolation', () => {
  const supplier1Req = makeReq(makeUser('supplier1', [APP_ROLES.SUPPLIER]));
  const adminReq = makeReq(makeUser('admin1', [APP_ROLES.ADMINISTRATOR]));
  const approverReq = makeReq(makeUser('approver1', [APP_ROLES.APPROVER]));

  assert.equal(assertSupplierOwnership(supplier1Req, 'supplier1'), true);
  assert.throws(() => assertSupplierOwnership(supplier1Req, 'supplier2'), (err) => err.status === 403);
  assert.equal(assertSupplierOwnership(adminReq, 'supplier2'), true);
  assert.throws(() => assertSupplierOwnership(approverReq, 'supplier1'), (err) => err.status === 403);
  assert.equal(assertSupplierOwnership(approverReq, 'supplier1', { allowApprover: true }), true);
});

test('Approver assignment allows only assigned approver or administrator', () => {
  const approver1Req = makeReq(makeUser('approver1', [APP_ROLES.APPROVER]));
  const approver2Req = makeReq(makeUser('approver2', [APP_ROLES.APPROVER]));
  const adminReq = makeReq(makeUser('admin1', [APP_ROLES.ADMINISTRATOR]));

  assert.equal(assertApproverAssignment(approver1Req, 'approver1'), true);
  assert.throws(() => assertApproverAssignment(approver2Req, 'approver1'), (err) => err.status === 403);
  assert.equal(assertApproverAssignment(adminReq, 'approver1'), true);
});

test('Segregation of Duties (SoD) blocks approving own created record', () => {
  const approver1Req = makeReq(makeUser('approver1', [APP_ROLES.APPROVER]));
  const approver2Req = makeReq(makeUser('approver2', [APP_ROLES.APPROVER]));

  assert.throws(
    () => assertSegregationOfDuties(approver1Req, 'approver1'),
    (err) => err.status === 403 && err.code === 'SOD_VIOLATION'
  );
  assert.equal(assertSegregationOfDuties(approver2Req, 'approver1'), true);
});

test('AuditLogger masks sensitive fields and preserves correlationId', async () => {
  const sanitized = sanitizeAuditValue({
    email: 'supplier1@example.com',
    password: 'super-secret-password',
    nested: { apiKey: 'abc123', accessToken: 'jwt-value', status: 'Approved' }
  });

  assert.equal(sanitized.email, 'supplier1@example.com');
  assert.equal(sanitized.password, '[REDACTED]');
  assert.equal(sanitized.nested.apiKey, '[REDACTED]');
  assert.equal(sanitized.nested.accessToken, '[REDACTED]');
  assert.equal(sanitized.nested.status, 'Approved');

  const req = makeReq(makeUser('admin1', [APP_ROLES.ADMINISTRATOR]), {
    'x-correlation-id': 'corr-phase3-001'
  });

  const captured = [];
  const entry = await recordAuditLog(
    {
      req,
      action: 'USER_ACTIVATED',
      entityType: 'Users',
      entityId: '11111111-1111-1111-1111-111111111111',
      oldValues: { isActive: false },
      newValues: { isActive: true, token: 'should-not-leak' }
    },
    { sink: async (item) => captured.push(item) }
  );

  assert.equal(captured.length, 1);
  assert.equal(entry.userRole, 'Administrator');
  assert.equal(entry.correlationId, 'corr-phase3-001');
  assert.match(entry.newValuesSummary, /\[REDACTED\]/);
  assert.doesNotMatch(entry.newValuesSummary, /should-not-leak/);
  assert.ok(getOrCreateCorrelationId(makeReq(null)));
});

test('xs-security.json defines Supplier, Approver, and Administrator scopes and role templates', () => {
  const xsPath = path.resolve(__dirname, '../../xs-security.json');
  const xs = JSON.parse(fs.readFileSync(xsPath, 'utf8'));

  const scopeNames = xs.scopes.map((s) => s.name);
  const templateNames = xs['role-templates'].map((r) => r.name);

  assert.deepEqual(scopeNames.sort(), [
    '$XSAPPNAME.Administrator',
    '$XSAPPNAME.Approver',
    '$XSAPPNAME.Supplier'
  ]);
  assert.deepEqual(templateNames.sort(), ['Administrator', 'Approver', 'Supplier']);
});

test('getUserRoles extracts unified CAP roles regardless of auth provider', () => {
  const user = makeUser('approver1', ['Approver', 'SomeOtherClaim']);
  assert.deepEqual(getUserRoles(user), ['Approver']);
});

test('buildAuditEntry generates valid correlationId when header is absent', () => {
  const entry = buildAuditEntry({
    req: makeReq(makeUser('supplier1', ['Supplier'])),
    action: 'TEST_ACTION',
    entityType: 'Suppliers'
  });
  assert.equal(entry.userRole, 'Supplier');
  assert.ok(entry.correlationId.length > 10);
});
