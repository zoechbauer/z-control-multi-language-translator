# npm Dependency and Lockfile Workflow

## Purpose

This document defines how to install dependencies, update packages, and prevent dependency problems when sharing this repository across developers or moving it to a different computer.

## Fresh Clone or New Computer

Do not run `npm update` during the initial setup of an existing repository. The lockfile is the single source of truth.

For an Ionic/Angular project with a lockfile, run:

```powershell
cd <project-root>
npm ci
npm run build
npm test
npm audit
```

Use `npm ci` because it performs a clean installation matching `package-lock.json` without silently altering the lockfile.

Run `npm audit` for visibility. It reports known vulnerabilities even when the application builds and passes tests successfully.

## Daily Development

After pulling changes, run:

```powershell
npm ci
npm run build
npm test
```

Prefer `npm ci` whenever dependencies may have changed. Do not run `npm update` automatically before every work session.

Use `npm install` only when intentionally modifying dependencies:

- **Adding a runtime package:**
  ```powershell
  npm install package-name
  ```
- **Adding a development package:**
  ```powershell
  npm install --save-dev package-name
  ```

Both commands update `package.json` and `package-lock.json`.

## Frontend and Firebase Functions Dependencies

Frontend and Firebase Functions dependencies are maintained independently. Treat the frontend repository and the `functions` directory as separate Node/npm projects when installing, updating, auditing, and building. Each project maintains its own `package.json` and `package-lock.json`.

### Frontend Package Families

- `firebase` and `@firebase/*` packages for browser and Ionic applications.
- `@angular/fire` for Angular integration.
- Firebase Analytics and Firestore client APIs used by application code.

### Functions Package Families

- `firebase-admin` for privileged server-side Firebase access.
- `firebase-functions` for the Cloud Functions runtime and triggers.
- `@google-cloud/*` packages for Google Cloud APIs.
- Node.js dependencies used exclusively by the Functions deployment.

These are separate dependency graphs. For example, frontend `@firebase/firestore@4.8.0` and backend `firebase-admin@12.6.0` do not need to share the same major version. The browser SDK and Admin SDK communicate through Firebase/Firestore service APIs and project configuration; npm does not require their package versions to align.

The following packages serve distinct roles and should not be treated as direct version peers:

- `firebase` is for browser/client applications.
- `firebase-admin` is for trusted server environments, including Cloud Functions.
- `firebase-functions` provides the Functions runtime and trigger API.
- `@firebase/*` packages are internal implementation packages used by the browser Firebase SDK.
- `@google-cloud/firestore` may be used transitively by `firebase-admin` and is managed independently of the browser SDK.

### Independent Maintenance Workflow

Update and test both dependency graphs separately:

```powershell
# Frontend
cd <landing-page-project>
npm outdated
npm audit
npm run build
npm test

# Firebase Functions
cd <functions-project>
npm outdated
npm audit
npm run build
npm test
```

Do not update `firebase-functions`, `firebase-admin`, or Cloud Functions Node.js packages merely because a newer frontend `firebase@latest` or `@angular/fire@latest` release exists. Verify backend compatibility separately, including:

- The configured Functions Node.js runtime.
- `firebase-admin` compatibility with the Functions runtime.
- Trigger and API changes in `firebase-functions`.
- Local emulator behavior.
- Deployed production behavior.

Keep frontend and functions packages on compatible, maintained versions within their respective projects. Plan and commit major upgrades separately. Integration smoke tests should cover client reads/writes, callable Functions, trigger Functions, authentication, Firestore security rules, and Firebase emulator behavior.

## Updating Existing Dependencies

Check for available updates regularly (e.g., monthly or before a planned maintenance window):

```powershell
npm outdated
```

`npm outdated` is read-only and displays:

- `Current`: The currently installed version.
- `Wanted`: The newest version allowed by the semver range in `package.json`.
- `Latest`: The newest published version, including potential major releases.

For allowed non-major updates, run:

```powershell
npm update
npm run build
npm test
npm audit
```

`npm update` refreshes compatible versions within the ranges specified in `package.json` and updates `package-lock.json`. Review the lockfile diff before committing.

For a major update, run:

```powershell
npm install package-name@latest
npm run build
npm test
npm audit
```

Major updates often introduce breaking API changes. Upgrade one major dependency at a time and verify it against the emulator or integration tests.

### Choosing an Update Target

`Latest` is not always the appropriate target. Select the newest version compatible with the application's framework line:

- Keep Angular, Angular CDK/build tooling, Angular ESLint, and `@angular/fire` on aligned Angular major versions.
- Keep Ionic and `@ionic/angular-toolkit` on compatible releases.
- Keep all Capacitor packages (`core`, `cli`, `app`, `haptics`, `keyboard`, `status-bar`) on the same major/minor family.
- Update `firebase` and `@angular/fire` together only after verifying peer dependency compatibility.
- Do not upgrade a framework solely because `npm outdated` reports a newer major release. Treat major migrations as separate, planned tasks.

For this Angular 20 project, framework updates should remain within the Angular 20 ecosystem rather than jumping automatically to Angular 21 or 22. The compatible package family includes `@angular/fire@20`, Angular 20 packages, Ionic 8, and Capacitor 8. Migrating to Angular 21 or 22 requires coordinated updates to TypeScript, Angular ESLint, Ionic, Capacitor, and application APIs.

Before selecting a major target, inspect its peer dependencies:

```powershell
npm view @angular/fire@20.1.1 peerDependencies
npm view @angular/fire@21.0.0 peerDependencies
npm view firebase@13.5.1 dependencies
npm view ngx-markdown@22.1.1 peerDependencies
```

Follow these guidelines:

1. Start with compatible patch and minor updates listed under `Wanted`.
2. Update a direct package when an audit report identifies it as the owner of a vulnerable transitive dependency.
3. Choose a compatible major release for the next migration rather than blindly picking the highest `Latest` version across all packages.
4. Upgrade coordinated framework families as a single set.
5. Maintain a clean commit or branch that can be reverted after integration testing.

## Security Audits

### Prioritizing Production Vulnerabilities

Identify vulnerabilities that affect the shipped production bundle first:

```powershell
npm audit
npm audit --omit=dev
npm audit --audit-level=high --omit=dev
npm audit --audit-level=critical --omit=dev
```

`npm audit --omit=dev` isolates findings in runtime dependencies. While vulnerabilities in development tooling (`devDependencies`) still require attention, separating them from runtime risks helps prioritize remediation.

### Standard Remediation Process

1. Run `npm audit` and inspect the full dependency chain.
2. Run `npm audit fix` to apply fixes that npm considers non-breaking.
3. Run `npm run build` and `npm test`.
4. Re-run `npm audit`.
5. For remaining findings, run `npm explain <package-name>` or `npm ls <package-name>` to identify the direct package owning the vulnerable transitive dependency.
6. Update the owning direct package first:
   ```powershell
   npm install package-name@wanted-version
   npm run build
   npm test
   npm audit
   ```

Do not use `npm audit fix --force` as a default remediation step. It can install breaking major versions that alter framework APIs and require code migrations.

Some findings require a major package upgrade, a package replacement, or a documented risk acceptance:

- Firebase/Angular Fire transitive findings may require a coordinated upgrade to compatible `firebase` and `@angular/fire` releases.
- `ngx-markdown` and `katex` findings may require migrating to a compatible newer `ngx-markdown` release or applying a targeted override.
- Build, test, and legacy tool findings may require aligned updates across Angular, `@angular-devkit`, Ionic, and supporting packages.

### Targeted Patching via `overrides` in `package.json`

When a direct dependency cannot be upgraded without breaking framework compatibility (for example, `ngx-markdown@22` requiring Angular 22 while the project stays on Angular 20), use the `overrides` field in `package.json` to force patched transitive versions:

```json
  "overrides": {
    "katex": "^0.18.2",
    "http-proxy-middleware": "^3.0.11",
    "tar": "^8.0.2",
    "websocket-driver": "^0.8.3"
  }
```

#### Rationale for Active Overrides

- **`katex` (`^0.18.2`):** Resolves the runtime vulnerability inherited through `ngx-markdown@20` and `mermaid` so the shipped production bundle has zero reported vulnerabilities (`npm audit --omit=dev`).
- **`http-proxy-middleware`, `tar`, and `websocket-driver`:** Resolve all `high` and `critical` findings in Angular CLI and dev-server tooling so developers running `npm ci` or `npm audit` only see `moderate` dev-tooling warnings.
- **Lifecycle:** Re-evaluate and remove obsolete overrides during the next major framework migration (e.g., Angular 21/22 and `ngx-markdown@22`), as the updated parent packages will pull in patched versions natively.

Use `overrides` strictly for targeted security patches after checking compatibility and peer-dependency constraints. After adding an override, run `npm install` (or `npm install --legacy-peer-deps` if required by peer constraints) and verify the resolved versions with `npm ls <package-name>`. Avoid broad overrides solely to silence moderate dev-tooling warnings.

### Current Remediation Strategy

The dependency tree currently reflects the following constraints:

- `firebase@11.10.0` owns `@firebase/firestore@4.8.0`, which depends on `@grpc/grpc-js@1.9.16`.
- `@angular/fire@20.1.1` requires Firebase 11 and supports Angular 20.
- `ngx-markdown@20.1.0` (along with `mermaid`) owns the transitive `katex` dependency.
- Remaining framework packages should not be upgraded solely because newer major versions exist.

Do not upgrade the Firebase major version merely to achieve zero `npm audit` findings. Keeping Firebase 11 aligns with Angular 20 and Angular Fire 20. Document any accepted audit findings and reassess them during the next planned framework migration.

Accepting a transitive finding temporarily is reasonable when:

- The application builds and passes all tests.
- The vulnerable code path is unreachable during normal browser execution.
- Firebase/Firestore is accessed strictly through documented APIs.
- No security audit mandates immediate remediation.
- A dedicated migration and testing phase is scheduled for the underlying framework.

This is not a permanent solution without periodic review. Re-evaluate open findings before every release, and schedule a coordinated Angular, Angular Fire, and Firebase migration. Backend `firebase-admin@12.6.0` is independent and does not need to change as part of this frontend decision.

#### Staged Remediation Sequence

1. **Apply compatible updates:**
   ```powershell
   npm update
   npm run build
   npm test
   npm audit
   ```
2. **Retain Firebase 11 and Angular Fire 20** until a planned major migration. Firebase 12.18.0 and 13.5.1 are future candidates but are not yet verified for this Angular 20 application.
3. **Handle `ngx-markdown` and `katex` separately:** Because `ngx-markdown@22.1.1` requires Angular 22, do not install it on Angular 20. Patch `katex` via `overrides` or test an Angular 20-compatible dependency chain. Always review Markdown rendering, Marked configuration, Mermaid, Prism, and KaTeX output after updating Markdown packages.
4. **Keep Capacitor 8 and Ionic 8 unchanged** unless a major migration is planned. Upgrade all members of each package family together when migrating.
5. **Plan Angular 21/22, Ionic 9, and Capacitor 9** as a separate migration effort after reviewing official migration guides and testing application integrations.

### Performing the Firebase Migration

Schedule a Firebase migration when upgrading Angular, adopting Angular Fire 22, or when a security review determines that an accepted finding can no longer be deferred.

Before migrating, verify package compatibility rather than relying on `npm audit` suggestions:

```powershell
npm view @angular/fire@20.1.1 peerDependencies
npm view @angular/fire@22.0.0 peerDependencies
npm view firebase@13.5.1 dependencies
npm view rxfire@6.3.0 peerDependencies
```

Upgrade the coordinated package family in a dedicated branch:

```powershell
npm install firebase@12.18.0
npm run build
npm test
npm audit
```

Note that Firebase 12.18.0 is an intermediate candidate and not a confirmed target for Angular 20. Moving to Firebase 13 and Angular Fire 22 requires Angular 22 and TypeScript 6 compatibility and must not be mixed into an Angular 20 codebase.

After upgrading Firebase or Angular Fire:

1. Run the build and unit tests.
2. Start the Firebase Emulator Suite.
3. Verify authentication, Firestore reads/writes, Analytics initialization, callable Functions, trigger Functions, and security rules.
4. Verify the production browser bundle and service integrations.
5. Re-run `npm audit`.
6. Commit `package.json` and `package-lock.json` together.

## Committing Dependency Files

Whenever dependencies change, commit both manifest files together:

- `package.json`
- `package-lock.json`

Never commit:

- `node_modules/`
- Personal npm cache files

Committing the lockfile ensures other developers can run `npm ci` to reproduce the exact same dependency tree.


## Update Capacitor and Android

After changing dependencies or Android configuration, synchronize the native project:

```powershell
npm install
npx cap sync android
```

## Recommended Commit and Release Checklists

### Before Committing Dependency Changes

1. Add, update, or override the target package.
2. Review `package.json`.
3. Review `package-lock.json`.
4. Run `npm run build`.
5. Run `npm test`.
6. Run `npm audit`.
7. Start Firebase emulators and execute an integration smoke test.
8. Commit `package.json` and `package-lock.json` together.

### Before Committing Code-Only Changes

1. Pull the latest changes.
2. Run `npm ci` if `package.json` or `package-lock.json` changed.
3. Run `npm run build`.
4. Run `npm test`.

## Recommended Maintenance Schedule

Run `npm outdated` on a regular schedule (e.g., monthly or at the start of each release cycle). Apply compatible `Wanted` updates via `npm update` once reviewed and tested. Schedule major framework updates separately to allow adequate time for migration and compatibility testing.
