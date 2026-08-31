import test from 'node:test';
import assert from 'node:assert/strict';
import { createRbacBackendApi } from '../src/plugins/rbac-backend/rbacBackend.js';
import { isActionAllowed, parseUserRoleMap, type RbacAction } from '../src/plugins/rbac-common/permissions.js';

const allActions: RbacAction[] = ['view', 'create', 'update', 'delete', 'manageRoles'];

test('administrator permissions pass for all actions', () => {
  for (const action of allActions) {
    assert.equal(isActionAllowed('administrator', action), true);
  }
});

test('developer permissions follow the matrix', () => {
  assert.equal(isActionAllowed('developer', 'view'), true);
  assert.equal(isActionAllowed('developer', 'create'), true);
  assert.equal(isActionAllowed('developer', 'update'), true);
  assert.equal(isActionAllowed('developer', 'delete'), false);
  assert.equal(isActionAllowed('developer', 'manageRoles'), false);
});

test('viewer permissions follow the matrix', () => {
  assert.equal(isActionAllowed('viewer', 'view'), true);
  assert.equal(isActionAllowed('viewer', 'create'), false);
  assert.equal(isActionAllowed('viewer', 'update'), false);
  assert.equal(isActionAllowed('viewer', 'delete'), false);
  assert.equal(isActionAllowed('viewer', 'manageRoles'), false);
});

test('backend rejects unauthorized direct API operations', () => {
  const api = createRbacBackendApi({
    userRoles: {
      'user:default/developer': 'developer',
      'user:default/viewer': 'viewer',
    },
  });

  assert.deepEqual(api.handleProtectedAction({ userRef: 'user:default/developer', action: 'delete' }), {
    status: 403,
    body: {
      error: 'Forbidden',
      message: 'You are not authorized to perform this action',
    },
  });

  assert.deepEqual(api.handleProtectedAction({ userRef: 'user:default/viewer', action: 'create' }), {
    status: 403,
    body: {
      error: 'Forbidden',
      message: 'You are not authorized to perform this action',
    },
  });
});

test('user role mapping is configurable and validates roles', () => {
  assert.deepEqual(parseUserRoleMap('{"user:default/admin":"administrator"}'), {
    'user:default/admin': 'administrator',
  });

  assert.throws(() => parseUserRoleMap('{"user:default/bad":"owner"}'), /Invalid RBAC role/);
});
