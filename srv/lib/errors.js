/**
 * Simple, consistent error helpers for SAP CAP service handlers.
 * Never exposes internal stack traces or sensitive secrets to clients.
 */

const cds = require('@sap/cds');

function rejectWith(req, statusCode, message, code) {
  if (req && typeof req.reject === 'function') {
    return req.reject(statusCode, message, code);
  }
  const err = new Error(message);
  err.status = statusCode;
  err.code = code || `HTTP_${statusCode}`;
  throw err;
}

function throwBadRequest(req, message, code = 'VALIDATION_ERROR') {
  return rejectWith(req, 400, message, code);
}

function throwUnauthorized(req, message = 'Authentication required.', code = 'UNAUTHORIZED') {
  return rejectWith(req, 401, message, code);
}

function throwForbidden(req, message = 'You are not authorized to perform this action.', code = 'FORBIDDEN') {
  return rejectWith(req, 403, message, code);
}

function throwNotFound(req, message = 'Requested resource was not found.', code = 'NOT_FOUND') {
  return rejectWith(req, 404, message, code);
}

function throwConflict(req, message, code = 'CONFLICT') {
  return rejectWith(req, 409, message, code);
}

module.exports = {
  cds,
  throwBadRequest,
  throwUnauthorized,
  throwForbidden,
  throwNotFound,
  throwConflict
};
