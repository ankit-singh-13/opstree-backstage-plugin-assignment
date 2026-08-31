# Backstage Plugin Developer Assignment

This repository contains a Backstage-style implementation for the Opstree technical assignment:

- Custom Authorization / RBAC plugin.
- GitLab integration configuration and helper implementation.
- Automated tests for authorization and GitLab failure scenarios.
- Sample catalog entity for a GitLab-hosted service.

## Prerequisites

- Node.js 20 or later.
- Yarn 1.22 or later.
- A Backstage app if you want to mount these plugin modules into a full Backstage instance.
- GitLab OAuth application credentials and a GitLab access token for live GitLab integration.

## Installation

```bash
yarn install
```

## Testing

```bash
yarn test
```

The tests cover:

- Administrator permissions are fully allowed.
- Developer permissions allow `view`, `create`, `update` and deny `delete`, `manageRoles`.
- Viewer permissions allow only `view`.
- Direct backend API authorization denies unauthorized write/admin actions with HTTP 403.
- GitLab missing token/authentication failure handling.
- GitLab project not found handling.

## Authorization / RBAC Design

Roles are defined in `src/plugins/rbac-common/permissions.ts`.

| Role | View | Create | Update | Delete | Manage Roles |
| --- | --- | --- | --- | --- | --- |
| Administrator | Allowed | Allowed | Allowed | Allowed | Allowed |
| Developer | Allowed | Allowed | Allowed | Denied | Denied |
| Viewer | Allowed | Denied | Denied | Denied | Denied |

The backend implementation is in `src/plugins/rbac-backend/rbacBackend.ts`.

The frontend UI example is in `src/plugins/rbac-frontend/RbacPage.tsx`.

Frontend controls are hidden or disabled based on the permission response, but the backend is still the source of truth. Direct API access is checked by `executeProtectedAction` and returns an HTTP 403 response through `handleProtectedAction` when the user lacks permission.

## Configuring User-to-Role Mapping

The mapping is intentionally simple and configurable. In a Backstage app, read the `rbac.userRoles` config block or provide the equivalent JSON through an environment variable.

Example config:

```yaml
rbac:
  userRoles:
    user:default/admin: administrator
    user:default/developer: developer
    user:default/viewer: viewer
```

Example environment value for tests or local wiring:

```bash
export RBAC_USER_ROLES_JSON='{"user:default/admin":"administrator","user:default/developer":"developer","user:default/viewer":"viewer"}'
```

Unknown users default to the safest role: `viewer`.

## GitLab Integration

Use `app-config.example.yaml` as the Backstage configuration template.

Required environment variables:

```bash
export BACKEND_SECRET='replace-with-local-secret'
export GITLAB_CLIENT_ID='replace-with-gitlab-oauth-client-id'
export GITLAB_CLIENT_SECRET='replace-with-gitlab-oauth-client-secret'
export GITLAB_TOKEN='replace-with-gitlab-token'
```

Do not commit these values.

The sample configuration includes:

- `auth.providers.gitlab` for GitLab authentication.
- `integrations.gitlab` for repository API access.
- A local catalog location pointing to `catalog-info.yaml`.

## Registering a GitLab Repository

Update `catalog-info.yaml` with your real GitLab project slug:

```yaml
metadata:
  annotations:
    gitlab.com/project-slug: your-group/your-project
    backstage.io/source-location: url:https://gitlab.com/your-group/your-project
  links:
    - url: https://gitlab.com/your-group/your-project
      title: GitLab Repository
```

After Backstage starts, the component appears in the catalog with a working link to GitLab. Backstage GitLab plugins can use the `gitlab.com/project-slug` annotation to display merge request, repository, and CI/CD pipeline information where installed.

## Error Handling

The GitLab helper in `src/plugins/gitlab/gitlabIntegration.ts` handles:

- Missing token configuration with a safe `401` error.
- GitLab `401` or `403` responses as authentication failures.
- GitLab `404` responses as repository-not-found failures.
- Other failed GitLab responses as generic retrieval failures.

Tokens are never included in thrown error messages.

## Backstage Mounting Notes

In a generated Backstage app, mount the backend RBAC route under `/api/rbac` and render `RbacPage` from a route such as `/rbac`.

Expected backend routes:

- `GET /api/rbac/me?userRef=user:default/admin`
- `POST /api/rbac/actions/:action`

The source in this repository keeps framework-specific glue small so the policy and tests remain easy to evaluate.

## Demo Evidence

Use `docs/demo.md` as a checklist for screenshots or a short recording after wiring the modules into a running Backstage app.

## Known Limitations

- This submission provides plugin source modules and Backstage configuration examples rather than a fully generated Backstage application scaffold.
- The user-to-role mapping is intentionally simple for the assignment. Production usage should integrate with an identity provider, groups, ownership metadata, or Backstage permission framework policies.
- Live GitLab CI/CD display depends on installing and mounting the relevant Backstage GitLab UI plugins in the host Backstage app.
