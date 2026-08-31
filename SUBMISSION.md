# Opstree Backstage Plugin Assignment Submission

## Candidate Submission Summary

This submission contains a Backstage-style plugin implementation for the Opstree Backstage Plugin Developer Assignment. The solution includes a custom Authorization / RBAC plugin, GitLab integration helper code, Backstage configuration examples, automated tests, and demonstration instructions for evaluator verification.

Repository URL: `https://github.com/ankit-singh-13/opstree-backstage-plugin-assignment`

## Scope Delivered

- Custom RBAC permission model with administrator, developer, and viewer roles.
- Backend authorization enforcement for protected actions.
- Frontend RBAC page that displays role-specific permissions and disables unauthorized actions.
- GitLab integration configuration example using OAuth credentials and an access token.
- GitLab helper implementation with safe error handling for missing tokens, authentication failures, and repository-not-found cases.
- Sample Backstage catalog component annotated with GitLab repository metadata.
- Automated tests for RBAC behavior and GitLab integration failure scenarios.
- Demonstration checklist for screenshots or recording evidence.

## Repository Contents

- `README.md`: Setup, testing, design notes, GitLab configuration, and mounting instructions.
- `package.json`: Scripts and dependency metadata.
- `src/plugins/rbac-common/permissions.ts`: RBAC roles, actions, permission matrix, and user-role parsing.
- `src/plugins/rbac-backend/rbacBackend.ts`: Backend authorization API and protected action handling.
- `src/plugins/rbac-frontend/RbacPage.tsx`: Frontend RBAC page example.
- `src/plugins/gitlab/gitlabIntegration.ts`: GitLab configuration validation and project fetch helper.
- `app-config.example.yaml`: Backstage configuration example for auth, GitLab integration, catalog, and RBAC mapping.
- `catalog-info.yaml`: Sample Backstage component with GitLab annotations and repository link.
- `tests/rbac.test.ts`: RBAC permission and backend-denial tests.
- `tests/gitlabIntegration.test.ts`: GitLab token, authentication, not-found, and successful retrieval tests.
- `docs/demo.md`: Demonstration evidence checklist and direct API validation command.

## Prerequisites

- Node.js 20 or later.
- Yarn 1.22 or later for the plugin repository.
- Git.
- A Backstage host application to run the plugin in a browser.
- GitLab OAuth credentials and a GitLab access token for live GitLab integration.

Check local tool versions:

```bash
node -v
yarn -v
git --version
```

## Setup Instructions

Clone the source repository:

```bash
git clone <repository-url>
cd Opstree-Assignment
```

Install dependencies:

```bash
yarn install
```

Run all validation checks:

```bash
yarn validate
```

Run tests only:

```bash
yarn test
```

Run TypeScript checks only:

```bash
yarn typecheck
```

Expected result: all tests pass and TypeScript exits without errors.

## Verified Test Result

The validation command was run locally with this result:

```text
tests 9
pass 9
fail 0
Validation complete.
```

## RBAC Design

The solution defines three roles and five protected actions.

| Role | View | Create | Update | Delete | Manage Roles |
| --- | --- | --- | --- | --- | --- |
| Administrator | Allowed | Allowed | Allowed | Allowed | Allowed |
| Developer | Allowed | Allowed | Allowed | Denied | Denied |
| Viewer | Allowed | Denied | Denied | Denied | Denied |

The frontend reflects these decisions by enabling or disabling action buttons. The backend remains the source of truth and returns HTTP `403` for unauthorized protected actions.

## RBAC Configuration Example

The user-to-role mapping can be configured in Backstage config:

```yaml
rbac:
  userRoles:
    user:default/admin: administrator
    user:default/developer: developer
    user:default/viewer: viewer
```

For tests or local wiring, the same mapping can be supplied through an environment variable:

```bash
export RBAC_USER_ROLES_JSON='{"user:default/admin":"administrator","user:default/developer":"developer","user:default/viewer":"viewer"}'
```

Unknown users default to the safest role, `viewer`.

## GitLab Configuration Example

The repository includes `app-config.example.yaml` with the expected Backstage configuration shape.

Required environment variables:

```bash
export BACKEND_SECRET='replace-with-local-secret'
export GITLAB_CLIENT_ID='replace-with-gitlab-oauth-client-id'
export GITLAB_CLIENT_SECRET='replace-with-gitlab-oauth-client-secret'
export GITLAB_TOKEN='replace-with-gitlab-token'
```

The example configuration includes:

- `auth.providers.gitlab` for GitLab OAuth authentication.
- `integrations.gitlab` for GitLab API access.
- `catalog.locations` pointing to `catalog-info.yaml`.
- `rbac.userRoles` for demo user role mapping.

Secrets are referenced through environment variables and must not be committed.

## Catalog Registration Example

The included `catalog-info.yaml` registers a sample service with GitLab annotations:

```yaml
metadata:
  annotations:
    gitlab.com/project-slug: platform/demo-service
    backstage.io/source-location: url:https://gitlab.com/platform/demo-service
  links:
    - url: https://gitlab.com/platform/demo-service
      title: GitLab Repository
      icon: gitlab
```

For a real evaluation environment, replace `platform/demo-service` with the actual GitLab group and project path.

## Local Browser Demonstration

This repository contains plugin source modules. To view the UI, mount the modules into a Backstage host app.

In the local workspace used for verification, a Backstage host app exists at:

```bash
/Users/ankitsinghvedic/Full-Stack-Revision/master/backstage-rbac-host
```

Run the local Backstage app:

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/backstage-rbac-host
yarn start
```

Open the RBAC page:

```text
http://localhost:3000/rbac
```

Backend API base URL:

```text
http://localhost:7007
```

Direct backend denial check:

```bash
curl -i -X POST http://localhost:7007/api/rbac/actions/delete \
  -H 'content-type: application/json' \
  -d '{"userRef":"user:default/viewer"}'
```

Expected result: HTTP `403` with a forbidden response.

## Demonstration Evidence Checklist

Attach screenshots or a short screen recording showing:

1. RBAC page as `administrator`, with all actions enabled.
2. RBAC page as `developer`, with `delete` and `manageRoles` disabled.
3. RBAC page as `viewer`, with only `view` enabled.
4. Direct backend API call returning HTTP `403` for a denied action.
5. Catalog component page showing the GitLab repository link.
6. GitLab project card/page showing repository or CI/CD information if the live GitLab plugin is mounted in the evaluator's Backstage host.

## Preparing the Git Repository for Submission

If the project folder is not already a Git repository, initialize and push it:

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/Opstree-Assignment
git init
git add README.md SUBMISSION.md package.json yarn.lock tsconfig.json app-config.example.yaml catalog-info.yaml docs src tests
git commit -m "Add Backstage RBAC and GitLab assignment solution"
git branch -M main
git remote add origin <repository-url>
git push -u origin main
```

After pushing, replace the placeholder at the top of this document with the final repository URL.

## Known Limitations

- The assignment repository provides plugin modules and configuration examples, not a standalone generated Backstage app scaffold.
- Live GitLab repository, merge request, or pipeline display requires valid GitLab credentials and the relevant GitLab Backstage UI plugins mounted in the host Backstage app.
- The demo role mapping is intentionally simple for assignment evaluation. Production RBAC should integrate with an identity provider, group ownership metadata, or Backstage permission policies.
