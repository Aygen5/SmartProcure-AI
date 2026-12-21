namespace smartprocure;

using { cuid, managed } from '@sap/cds/common';
using { smartprocure.RoleCode } from './common';

/**
 * Application user profile linked to external identity provider (XSUAA / local mock).
 * Passwords and raw tokens are never stored here.
 */
@assert.unique: {
  externalSubject : [externalSubjectId],
  email           : [email]
}
entity Users : cuid, managed {
  externalSubjectId : String(120) not null;
  email             : String(255) not null;
  fullName          : String(150) not null;
  department        : String(100);
  isActive          : Boolean not null default true;
  roles             : Composition of many UserRoles on roles.user = $self;
}

/**
 * Application roles aligned with Supplier, Approver, and Administrator responsibilities.
 */
@assert.unique: {
  roleCode : [code]
}
entity Roles : cuid, managed {
  code        : RoleCode not null;
  name        : String(100) not null;
  description : String(500);
  isActive    : Boolean not null default true;
}

/**
 * Join entity allowing explicit user-to-role assignments and audit traceability.
 */
@assert.unique: {
  userRolePair : [user, role]
}
entity UserRoles : cuid {
  user       : Association to Users not null;
  role       : Association to Roles not null;
  assignedAt : Timestamp not null;
  assignedBy : Association to Users;
}
