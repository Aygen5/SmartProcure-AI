/**
 * Simple, immutable audit logging and correlation-ID helper.
 * Masks sensitive keys so passwords, tokens, and secrets are never logged.
 */

const { randomUUID } = require('crypto');
const cds = require('@sap/cds');

const SENSITIVE_KEYS = ['password', 'token', 'secret', 'apikey', 'api_key', 'authorization', 'jwt', 'credential'];

function getOrCreateCorrelationId(req) {
  const existing =
    req?.headers?.['x-correlation-id'] ||
    req?.headers?.['X-Correlation-Id'] ||
    req?.correlationId;

  if (existing && typeof existing === 'string' && existing.trim()) {
    return existing.trim().slice(0, 100);
  }
  return randomUUID();
}

function sanitizeAuditValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'object') return value;

  if (Array.isArray(value)) {
    return value.map(sanitizeAuditValue);
  }

  const sanitized = {};
  for (const [key, val] of Object.entries(value)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = SENSITIVE_KEYS.some((term) => lowerKey.includes(term));
    sanitized[key] = isSensitive ? '[REDACTED]' : sanitizeAuditValue(val);
  }
  return sanitized;
}

function formatAuditSummary(value) {
  if (value === null || value === undefined) return null;
  const cleaned = sanitizeAuditValue(value);
  const text = typeof cleaned === 'string' ? cleaned : JSON.stringify(cleaned);
  return text.slice(0, 2000);
}

function detectPrimaryRole(user) {
  if (!user || typeof user.is !== 'function') return 'Anonymous';
  if (user.is('Administrator')) return 'Administrator';
  if (user.is('Approver')) return 'Approver';
  if (user.is('Supplier')) return 'Supplier';
  return 'Authenticated';
}

function buildAuditEntry({ req, userId = null, action, entityType, entityId = null, oldValues = null, newValues = null }) {
  return {
    ID: randomUUID(),
    user_ID: userId,
    userRole: detectPrimaryRole(req?.user),
    action: String(action).slice(0, 80),
    entityType: String(entityType).slice(0, 50),
    entityId: entityId || null,
    oldValuesSummary: formatAuditSummary(oldValues),
    newValuesSummary: formatAuditSummary(newValues),
    correlationId: getOrCreateCorrelationId(req),
    createdAt: new Date().toISOString()
  };
}

/**
 * Persists an audit entry using CAP CQL when DB is connected.
 * In DB-free unit tests, an optional sink function can capture the entry instead.
 */
async function recordAuditLog(params, { tx = null, sink = null } = {}) {
  const entry = buildAuditEntry(params);
  if (typeof sink === 'function') {
    await sink(entry);
    return entry;
  }
  const db = tx || cds;
  await db.run(INSERT.into('smartprocure.AuditLogs').entries(entry));
  return entry;
}

module.exports = {
  getOrCreateCorrelationId,
  sanitizeAuditValue,
  formatAuditSummary,
  buildAuditEntry,
  recordAuditLog
};
