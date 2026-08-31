import React, { useEffect, useState } from 'react';
import { protectedActions, type RbacAction, type RbacRole } from '../rbac-common/permissions.js';

interface AccessResponse {
  userRef: string;
  role: RbacRole;
  permittedActions: RbacAction[];
}

interface RbacPageProps {
  userRef?: string;
  baseUrl?: string;
}

const roleOptions = [
  { label: 'Administrator', userRef: 'user:default/admin' },
  { label: 'Developer', userRef: 'user:default/developer' },
  { label: 'Viewer', userRef: 'user:default/viewer' },
] as const;

export function RbacPage({ userRef = 'user:default/developer', baseUrl = '/api/rbac' }: RbacPageProps) {
  const [selectedUserRef, setSelectedUserRef] = useState(userRef);
  const [access, setAccess] = useState<AccessResponse | undefined>();
  const [message, setMessage] = useState('Loading access policy...');

  useEffect(() => {
    setMessage('Loading access policy...');
    fetch(`${baseUrl}/me?userRef=${encodeURIComponent(selectedUserRef)}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to load RBAC policy');
        }
        return response.json() as Promise<AccessResponse>;
      })
      .then(data => {
        setAccess(data);
        setMessage('');
      })
      .catch(() => setMessage('Unable to load access policy'));
  }, [baseUrl, selectedUserRef]);

  async function runAction(action: RbacAction) {
    const response = await fetch(`${baseUrl}/actions/${action}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ userRef: selectedUserRef }),
    });

    setMessage(response.ok ? `${action} allowed` : `${action} denied by backend policy`);
  }

  function handleRoleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setSelectedUserRef(event.target.value);
  }

  if (!access) {
    return (
      <section>
        <h2>Authorization / RBAC</h2>
        <label htmlFor="rbac-role-select">Role</label>
        <select id="rbac-role-select" value={selectedUserRef} onChange={handleRoleChange}>
          {roleOptions.map(option => (
            <option key={option.userRef} value={option.userRef}>
              {option.label}
            </option>
          ))}
        </select>
        <p>{message}</p>
      </section>
    );
  }

  return (
    <section>
      <h2>Authorization / RBAC</h2>

      <label htmlFor="rbac-role-select">Role</label>
      <select id="rbac-role-select" value={selectedUserRef} onChange={handleRoleChange}>
        {roleOptions.map(option => (
          <option key={option.userRef} value={option.userRef}>
            {option.label}
          </option>
        ))}
      </select>

      <p>User: {access.userRef}</p>
      <p>Role: {access.role}</p>
      <div>
        {protectedActions.map((action: RbacAction) => {
          const allowed = access.permittedActions.includes(action);
          return (
            <button key={action} disabled={!allowed} onClick={() => runAction(action)}>
              {allowed ? action : `${action} (not allowed)`}
            </button>
          );
        })}
      </div>
      {message ? <p>{message}</p> : null}
    </section>
  );
}
