using { smartprocure as db } from '../../db';

/**
 * User profile and role administration service.
 * Authorization uses standard CAP roles so local Mock Auth and production XSUAA share identical rules.
 */
@path: '/odata/v4/user'
@requires: 'authenticated-user'
service UserService {

  @(restrict: [
    { grant: 'READ', to: ['Supplier', 'Approver'], where: 'externalSubjectId = $user' },
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Users as projection on db.Users;

  @(restrict: [
    { grant: 'READ', to: 'authenticated-user' },
    { grant: ['CREATE', 'UPDATE'], to: 'Administrator' }
  ])
  entity Roles as projection on db.Roles;

  @(restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE', 'DELETE'], to: 'Administrator' }
  ])
  entity UserRoles as projection on db.UserRoles;

  type CurrentUserProfile {
    subjectId     : String;
    roles         : array of String;
    correlationId : String;
  }

  /**
   * Returns current authenticated caller identity and assigned CAP roles.
   */
  function getMyProfile() returns CurrentUserProfile;

  /**
   * Activates or deactivates an application user (Administrator only).
   */
  @requires: 'Administrator'
  action setUserActiveStatus(userId : UUID, isActive : Boolean) returns Users;
}
