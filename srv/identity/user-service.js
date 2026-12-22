/**
 * CAP service handler for UserService.
 * Uses unified req.user checks and writes immutable AuditLogs on status/role changes.
 */

const cds = require('@sap/cds');
const { requireAuthenticatedUser, getUserRoles } = require('../lib/auth-helpers');
const { getOrCreateCorrelationId, recordAuditLog } = require('../lib/audit-logger');
const { throwBadRequest, throwNotFound } = require('../lib/errors');

module.exports = class UserService extends cds.ApplicationService {
  init() {
    const { Users, UserRoles } = this.entities;

    this.on('getMyProfile', async (req) => {
      const user = requireAuthenticatedUser(req);
      return {
        subjectId: user.id,
        roles: getUserRoles(user),
        correlationId: getOrCreateCorrelationId(req)
      };
    });

    this.on('setUserActiveStatus', async (req) => {
      requireAuthenticatedUser(req);
      const { userId, isActive } = req.data;

      if (!userId || typeof isActive !== 'boolean') {
        return throwBadRequest(req, 'Both userId and boolean isActive are required.');
      }

      const existing = await SELECT.one.from(Users).where({ ID: userId });
      if (!existing) {
        return throwNotFound(req, `User ${userId} was not found.`);
      }

      await UPDATE(Users).set({ isActive }).where({ ID: userId });

      await recordAuditLog({
        req,
        userId: existing.ID,
        action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
        entityType: 'Users',
        entityId: userId,
        oldValues: { isActive: existing.isActive },
        newValues: { isActive }
      });

      return SELECT.one.from(Users).where({ ID: userId });
    });

    this.after(['CREATE', 'DELETE'], UserRoles, async (data, req) => {
      const record = Array.isArray(data) ? data[0] : data;
      await recordAuditLog({
        req,
        action: req.event === 'CREATE' ? 'ROLE_ASSIGNED' : 'ROLE_REMOVED',
        entityType: 'UserRoles',
        entityId: record?.ID || req.data?.ID || null,
        newValues: req.data
      });
    });

    return super.init();
  }
};
