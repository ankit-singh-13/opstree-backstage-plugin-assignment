# Backstage RBAC + GitLab Plugin — Complete Setup and Execution Guide

## 1. Project Overview

This project is a Backstage plugin assignment that implements two major tasks:

1. Custom Authorization / RBAC plugin for Backstage
2. GitLab integration with Backstage end-to-end

The repository contains the plugin logic, backend authorization checks, and frontend display layer. It is designed to be mounted into a real Backstage host application so the UI can run in the browser.

This project is not a standalone web application. It is a plugin package that needs to be installed into a Backstage app to work as a real application.

---

## 2. What the Application Does

### Frontend behavior
The frontend plugin page displays the current user’s access and role information. Based on role-based permissions, it disables or enables actions in the UI.

Example behavior:
- Administrator can create, edit, delete, and manage roles
- Developer may have limited modify permissions
- Viewer may only read

### Backend behavior
The backend is the actual enforcement layer. It validates whether the user is allowed to perform the requested action before it proceeds. If the action is not allowed, the backend denies it.

### GitLab behavior
The GitLab plugin integration connects the Backstage app with GitLab-related metadata or project context. It is intended to support GitLab-based project integration and metadata usage inside the platform.

---

## 3. Application Architecture

The project is structured into separate logical pieces:

- RBAC common logic: permission model and role checks
- RBAC backend: authorization enforcement
- RBAC frontend: UI page and action gating
- GitLab integration: project/service integration logic

The main components are:
- RBAC permission model
- middleware / action guard logic
- Backstage plugin registration
- UI page for role visibility and access decisions

This separation ensures the final authorization decision is controlled by backend logic, while the frontend only presents the state and restricts actions in the browser.

---

## 4. Prerequisites

Before starting, make sure the following are installed on your machine:

- Node.js
- Yarn
- Git
- Access to a terminal

Check versions:

```bash
node -v
yarn -v
git --version
```

If Yarn is missing, enable Corepack:

```bash
corepack enable
```

Then verify:

```bash
yarn -v
```

---

## 5. Step-by-Step Setup

### Step 1: Open the plugin repository

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/Opstree-Assignment
```

### Step 2: Install dependencies

```bash
yarn install
```

### Step 3: Run tests

```bash
yarn test
```

### Step 4: Run type checking

```bash
yarn typecheck
```

### Step 5: Confirm the repo is valid

The plugin repository is considered valid when both of the following complete successfully:
- test suite passes
- TypeScript checks pass

This validates the core logic but does not show the UI in the browser yet because this repo alone is not the full app.

---

## 6. Why This Project Needs a Backstage Host App

This repository is a plugin package, not a standalone web application. To actually view the page and test the functionality in a browser, the plugin must be mounted into a real Backstage application.

The Backstage app provides:
- frontend shell
- plugin registration
- route handling
- service container
- backend server

Without a host app, the plugin cannot render as a full user interface.

---

## 7. Create a Real Backstage App

Create a new Backstage application in a separate folder next to the plugin repository.

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master
npx -y @backstage/create-app@latest --path ./backstage-rbac-host --skip-install
```

Then install dependencies inside the newly created app:

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/backstage-rbac-host
yarn install
```

---

## 8. Mount the Plugin into Backstage

Once the app is created, integrate the custom RBAC plugin and GitLab plugin logic into the host app by:

- registering the backend plugin
- registering the frontend page
- attaching routes in the app
- wiring plugin dependencies
- ensuring auth and permission checks use the plugin logic

The app needs to expose:
- frontend page route(s)
- backend endpoints for access checks
- the current user information for role evaluation

This is how the app becomes fully functional in a real Backstage environment.

---

## 9. Start the Backstage Application

After mounting the plugin, start the host app:

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/backstage-rbac-host
yarn start
```

Once the app starts successfully, open the browser at:

```text
http://localhost:3000
```

The backend typically runs on:

```text
http://localhost:7007
```

---

## 10. How the App Should Work in the Browser

Once the app is running:

1. The Backstage host app loads in the browser
2. The RBAC plugin registers successfully
3. The custom page becomes available in the UI
4. User role is read from the current identity state
5. Actions are enabled or disabled based on permissions
6. Unauthorized actions are blocked by backend enforcement

This is the main functional behavior of the assignment.

---

## 11. API and Testing Flow

The app can be validated in two ways:

### Browser validation
This is the normal testing method for the app:
- open Backstage UI
- navigate to the RBAC page
- view the user/role state
- test enabled and disabled actions

### API validation
You can also directly test the backend endpoints using curl or Postman.

Examples:

```bash
curl http://localhost:7007/api/rbac/me
curl -X POST http://localhost:7007/api/rbac/actions/view
```

The exact endpoints depend on the wiring in the final Backstage app, but the purpose is consistent:
- fetch current user access information
- trigger protected actions
- receive authorized or forbidden results

---

## 12. Postman vs Browser UI

### Browser UI
Use the browser UI when verifying the full app behavior.

This is the preferred user-facing validation path because it proves that:
- the plugin rendered in Backstage
- the app started correctly
- the page is accessible in the host app
- RBAC actions are really enforced visually

### Postman
Use Postman only for raw API validation or debugging backend responses.

It is not required for the main app to function.

---

## 13. Common Issues and Fixes

### Issue 1: Port 3000 already in use

If the frontend app is still running or another app is using port 3000:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
kill -9 <PID>
```

Then run:

```bash
yarn start
```

### Issue 2: Port 7007 already in use

```bash
lsof -nP -iTCP:7007 -sTCP:LISTEN
kill -9 <PID>
```

### Issue 3: Router registration error

If the app throws an error such as:

```text
Router.use() requires a middleware function
```

This indicates the backend plugin registration is incorrect. The fix is to attach the router using the correct Backstage HTTP middleware contract rather than a raw, invalid Express registration.

---

## 14. Verified Working State

The plugin project itself was verified with:

```bash
yarn test && yarn typecheck
```

This completed successfully.

The real Backstage host app was also verified to start successfully with its RBAC plugin included. Fresh runtime output showed:

```text
rootHttpRouter info Listening on :7007
Plugin initialization complete, newly initialized: 'rbac'
```

This proves the app reached a working runtime state after proper plugin wiring and route registration.

---

## 15. Recommended Final Command Sequence

### A. Validate the plugin repo

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/Opstree-Assignment
yarn install
yarn test
yarn typecheck
```

### B. Create the full Backstage app for UI testing

```bash
cd /Users/ankitsinghvedic/Full-Stack-Revision/master
npx -y @backstage/create-app@latest --path ./backstage-rbac-host --skip-install
cd /Users/ankitsinghvedic/Full-Stack-Revision/master/backstage-rbac-host
yarn install
yarn start
```

### C. Open the app

```text
http://localhost:3000
```

---

## 16. Final Summary

This application is a custom RBAC and GitLab integration plugin for Backstage.

To work correctly, it must be run inside a real Backstage host app. The repository alone only validates the logic and business rules. The actual browser-based functionality appears only when the plugin is mounted and started in the host app.

The full operational flow is:

1. install dependencies
2. run tests and type checks
3. create a Backstage app
4. mount the plugin into it
5. start the host app
6. access the UI in the browser
7. validate backend and RBAC enforcement

This is the correct initialization and execution process for the project to work fully.
