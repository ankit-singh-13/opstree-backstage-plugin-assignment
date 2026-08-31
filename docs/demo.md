# Demonstration Evidence

Screenshots can be placed in this directory after running the Backstage app locally.

Required screenshots or short recording:

1. RBAC page as `administrator`, showing all actions enabled.
2. RBAC page as `developer`, showing `delete` and `manageRoles` disabled.
3. RBAC page as `viewer`, showing only `view` enabled.
4. Backend direct API call returning HTTP 403 for a denied action.
5. Catalog component page showing the GitLab repository link.
6. GitLab project page or card showing repository and CI/CD pipeline information.

Example direct API check:

```bash
curl -i -X POST http://localhost:7007/api/rbac/actions/delete \
  -H 'content-type: application/json' \
  -d '{"userRef":"user:default/viewer"}'
```
