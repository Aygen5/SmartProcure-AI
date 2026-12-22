/**
 * Unified authorization helpers using CAP's standard req.user abstraction.
 * Works identically under local Mock Auth (dev/test) and BTP XSUAA (production).
 */

const { throwUnauthorized, throwForbidden } = require('./errors');

const APP_ROLES = Object.freeze({
  SUPPLIER: 'Supplier',
  APPROVER: 'Approver',
  ADMINISTRATOR: 'Administrator'
});

function requireAuthenticatedUser(req) {
  const user = req?.user;
  if (!user || !user.id || user.id === 'anonymous') {
    throwUnauthorized(req, 'Authenticated user is required.');
  }
  return user;
}

function hasRole(user, roleName) {
  return Boolean(user && typeof user.is === 'function' && user.is(roleName));
}

function getUserRoles(user) {
  return Object.values(APP_ROLES).filter((role) => hasRole(user, role));
}

/**
 * Ensures a Supplier only accesses records belonging to their own supplier profile.
 * Administrators (and optionally Approvers when explicitly allowed) bypass owner match.
 */
function assertSupplierOwnership(req, ownerUserId, { allowApprover = false } = {}) {
  const user = requireAuthenticatedUser(req);

  if (hasRole(user, APP_ROLES.ADMINISTRATOR)) return true;
  if (allowApprover && hasRole(user, APP_ROLES.APPROVER)) return true;

  if (hasRole(user, APP_ROLES.SUPPLIER) && ownerUserId && user.id === ownerUserId) {
    return true;
  }

  return throwForbidden(req, 'Access denied: you can only access your own supplier records.');
}

/**
 * Ensures an Approver only acts on records assigned to them (unless Administrator).
 */
function assertApproverAssignment(req, assignedApproverSubjectId) {
  const user = requireAuthenticatedUser(req);

  if (hasRole(user, APP_ROLES.ADMINISTRATOR)) return true;

  if (hasRole(user, APP_ROLES.APPROVER) && assignedApproverSubjectId && user.id === assignedApproverSubjectId) {
    return true;
  }

  return throwForbidden(req, 'Access denied: you are not assigned as an authorized approver for this record.');
}

/**
 * Segregation of Duties (SoD): prevents a user from approving their own PR, PO, or request.
 */
function assertSegregationOfDuties(req, creatorSubjectId) {
  const user = requireAuthenticatedUser(req);

  if (creatorSubjectId && user.id === creatorSubjectId) {
    return throwForbidden(
      req,
      'Segregation of Duties violation: you cannot approve a record you created.',
      'SOD_VIOLATION'
    );
  }
  return true;
}

module.exports = {
  APP_ROLES,
  requireAuthenticatedUser,
  hasRole,
  getUserRoles,
  assertSupplierOwnership,
  assertApproverAssignment,
  assertSegregationOfDuties
};
