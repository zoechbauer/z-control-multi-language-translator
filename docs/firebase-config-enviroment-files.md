# Firebase and Environment Configuration

This guide explains how the frontend receives application and Firebase settings.
The source of truth is [.env.local.template](../.env.local.template), and the
[environment generator](../tools/generate-env.js) creates the generated Angular
environment files.

## Configuration Files

| File | Purpose |
| --- | --- |
| `.env.local.template` | Documented template for local environment values |
| `.env.local` | Local values; never commit this file |
| `tools/generate-env.js` | Reads environment variables and `.env.local`, then generates Angular configuration |
| `src/environments/environment.ts` | Development environment generated from `.env.local` |
| `src/environments/environment.prod.ts` | Production environment generated from `.env.local` |
| `src/environments/environment.template.ts` | Development template with placeholders |
| `src/environments/environment.prod.template.ts` | Production template with placeholders |

The generated environment files are ignored by Git. Do not edit
`environment.ts` or `environment.prod.ts` directly.

## Create Local Configuration

Copy the template and fill in the values for the app and Firebase project:

```powershell
Copy-Item .env.local.template .env.local
```

Do not commit `.env.local`.

Generate both Angular environment files:

```powershell
npm run generate-env
```

The command runs [tools/generate-env.js](../tools/generate-env.js). It also
allows process environment variables to override values read from `.env.local`.

## Environment Values

The generator creates two environment objects:

- `environment.ts`: `production` is `false`.
- `environment.prod.ts`: `production` is `true`.

Angular replaces `environment.ts` with `environment.prod.ts` for the production
configuration, as defined in [angular.json](../angular.json).

The `.env.local.template` currently documents firebase values
such as:

```dotenv
USE_FIREBASE_EMULATOR=false
USE_STAGING_FUNCTIONS=false
```

Firebase web configuration values use these variables:

```dotenv
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
FIREBASE_MEASUREMENT_ID=
```

Optional staging values use the same structure with the `FIREBASE_STAGING_`
prefix:

```dotenv

FIREBASE_STAGING_API_KEY=
FIREBASE_STAGING_AUTH_DOMAIN=
FIREBASE_STAGING_PROJECT_ID=
FIREBASE_STAGING_STORAGE_BUCKET=
FIREBASE_STAGING_MESSAGING_SENDER_ID=
FIREBASE_STAGING_APP_ID=
FIREBASE_STAGING_MEASUREMENT_ID=
```

Use real project values only in `.env.local`, environment variables, or your
secret-management system. Do not place service-account keys or private
credentials in this guide or in source-controlled environment files.

## Build Behavior

### Development web build

```powershell
npm start
```

The development environment may use staging credentials and Firebase emulator
hosts when `USE_STAGING_FUNCTIONS` or `USE_FIREBASE_EMULATOR` is enabled.

### Production web build

```powershell
npm run generate-env
npm run start:prod
```

The generated `environment.prod.ts` disables staging and emulator settings
regardless of their local boolean values.

The production build replaces `environment.ts` with `environment.prod.ts`
through the Angular production configuration.

### Android build

After generating and building the web assets:

```powershell
npm run generate-env
npx ng build --configuration production
npx cap sync android
```

Then open or build the project in Android Studio.

The Android app contains the web bundle generated during the Angular build.
It does not read `.env.local` directly at runtime. Re-run the production build
and `npx cap sync android` whenever environment values change.

Native production builds must use production Firebase credentials and must not
connect to Firebase emulator hosts. Emulator connections are enabled only for
development/web contexts.

## Credential Selection

[FirebaseCredentials](../src/app/services/firebase-credentials.ts) chooses the
Firebase configuration:

- Every production build uses `environment.firebase`.
- A non-production build uses `environment.firebaseStaging` only when
  `environment.useStagingFunctions` is `true`.
- A non-production build uses `environment.firebase` when staging is disabled.

This behavior is independent of whether the development build runs in a browser
or as a native Capacitor app. The production environment is the deciding safety
boundary.

## Emulator Selection

Set `USE_FIREBASE_EMULATOR=true` only for local development.

The generator sets `app.useFirebaseEmulator` to `false` in
`environment.prod.ts`. The app configuration additionally prevents emulator
connections from native production builds.

The emulator ports are:

- Firestore: `8080`
- Functions: `5001`

Start emulator services from the separate backend repository or according to
the repository's local testing guides.

Do not connect production or native builds to `localhost`, `127.0.0.1`, or a
development-only host address.

## Security

- Firebase web configuration is client-visible. API keys do not replace
  Firebase Security Rules or App Check.
- Keep service-account keys, signing credentials, keystores, and private URLs
  outside Git.
- Review `.gitignore` before committing environment changes.
- Restrict Firebase APIs and configure Security Rules and App Check for the
  deployed project.
- Never place real `.env.local` values or credentials in documentation, diffs,
  screenshots, or logs.

## CI and Automation

Configure the required environment variables in the CI secret store or pipeline
environment. Then run:

```powershell
npm run generate-env
npx ng build --configuration production
```

For Android automation, continue with:

```powershell
npx cap sync android
```

Never generate or commit environment files into the repository. Treat the
templates and generator as source-controlled configuration and the generated
values as build inputs.
