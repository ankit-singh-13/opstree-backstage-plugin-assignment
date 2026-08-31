export type RbacRole = 'administrator' | 'developer' | 'viewer';

export type RbacAction = 'view' | 'create' | 'update' | 'delete' | 'manageRoles';

export type UserRoleMap = Record<string, RbacRole>;

export const rbacPermissions: Record<RbacRole, readonly RbacAction[]> = {
  administrator: ['view', 'create', 'update', 'delete', 'manageRoles'],
  developer: ['view', 'create', 'update'],
  viewer: ['view'],
};

export const protectedActions: readonly RbacAction[] = [
  'view',
  'create',
  'update',
  'delete',
  'manageRoles',
];

export function getUserRole(userRef: string, userRoles: UserRoleMap): RbacRole {
  return userRoles[userRef] ?? 'viewer';
}

export function isActionAllowed(role: RbacRole, action: RbacAction): boolean {
  return rbacPermissions[role].includes(action);
}

export function assertAllowed(role: RbacRole, action: RbacAction): void {
  if (!isActionAllowed(role, action)) {
    throw new AuthorizationError(`Role ${role} is not allowed to perform ${action}`);
  }
}

export class AuthorizationError extends Error {
  readonly statusCode = 403;

  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export function parseUserRoleMap(rawValue: string | undefined): UserRoleMap {
  if (!rawValue) {
    return {};
  }

  const parsed = JSON.parse(rawValue) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('RBAC user role mapping must be a JSON object');
  }

  const result: UserRoleMap = {};
  for (const [userRef, role] of Object.entries(parsed)) {
    if (!isRbacRole(role)) {
      throw new Error(`Invalid RBAC role configured for ${userRef}`);
    }
    result[userRef] = role;
  }
  return result;
}

function isRbacRole(value: unknown): value is RbacRole {
  return value === 'administrator' || value === 'developer' || value === 'viewer';
}
