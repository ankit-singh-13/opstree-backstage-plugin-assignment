import {
  assertAllowed,
  getUserRole,
  isActionAllowed,
  protectedActions,
  type RbacAction,
  type UserRoleMap,
} from '../rbac-common/permissions.js';

export interface RbacBackendRequest {
  userRef: string;
  action: RbacAction;
  body?: unknown;
}

export interface RbacBackendResponse {
  status: number;
  body: unknown;
}

export interface RbacBackendOptions {
  userRoles: UserRoleMap;
}

export class RbacBackendApi {
  constructor(private readonly options: RbacBackendOptions) {}

  getCurrentAccess(userRef: string): RbacBackendResponse {
    const role = getUserRole(userRef, this.options.userRoles);

    return {
      status: 200,
      body: {
        userRef,
        role,
        permittedActions: protectedActions.filter(action => isActionAllowed(role, action)),
      },
    };
  }

  executeProtectedAction(request: RbacBackendRequest): RbacBackendResponse {
    const role = getUserRole(request.userRef, this.options.userRoles);
    assertAllowed(role, request.action);

    return {
      status: 200,
      body: {
        action: request.action,
        result: 'allowed',
        role,
      },
    };
  }

  handleProtectedAction(request: RbacBackendRequest): RbacBackendResponse {
    try {
      return this.executeProtectedAction(request);
    } catch (error) {
      if (error instanceof Error && error.name === 'AuthorizationError') {
        return {
          status: 403,
          body: {
            error: 'Forbidden',
            message: 'You are not authorized to perform this action',
          },
        };
      }

      throw error;
    }
  }
}

export function createRbacBackendApi(options: RbacBackendOptions): RbacBackendApi {
  return new RbacBackendApi(options);
}
