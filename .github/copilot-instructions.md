# z-control Translator Repository Instructions

## Project summary

This repository contains the Ionic 8 + Angular 20 frontend for z-control Translator.
The app translates text with Google Cloud Translation, provides browser and native text-to-speech,
tracks monthly character usage and quota, and supports English/German UI localization.

The app may use Firebase Authentication, Firestore, Cloud Functions, and Firebase Hosting.
Cloud Functions and backend implementation live in the separate
[z-control Backend Functions](https://github.com/zoechbauer/z-control-backend-functions) repository.
Do not add backend code or assume it belongs here.

## Technology and versions

- Angular 20.3 / TypeScript 5.9
- Ionic 8.8 / Ionic standalone components
- RxJS 7.8
- Firebase 11.10 / `@angular/fire` 20
- Ionic Storage Angular 4 / LocalForage
- ngx-translate 17
- Capacitor 8.4 for Android
- Web Speech API in browsers and `@capacitor-community/text-to-speech` natively
- Karma 6 / Jasmine 6 for frontend unit tests
- Angular CLI application builder and SCSS
- Markdown rendering through `ngx-markdown`

## Important source locations

- `src/main.ts`: bootstrap entry point and global Ionicons registration
- `src/app/app.component.ts`: startup, platform setup, storage/Firebase initialization, and connectivity monitoring
- `src/app/app.config.ts`: Angular providers for routing, Ionic, HTTP, translation, Firebase, and emulator setup
- `src/app/app-routes.ts`: root lazy route configuration
- `src/app/tabs/tabs-routes.ts`: Translation and Settings tab routes
- `src/app/tab-translation/`: primary translation page
- `src/app/tab-settings/`: settings page
- `src/app/services/`: Firebase, translation, storage, text-to-speech, connectivity, platform, and utility services
- `src/app/ui/components/`: reusable UI components and settings accordions
- `src/app/shared/`: constants, enums, interfaces, and shared Firebase types
- `src/app/services.module.ts`: compatibility/provider module for Ionic Storage and existing service providers
- `src/assets/i18n/`: English and German translations
- `src/environments/`: environment source and generated environment files
- `src/theme/`: Ionic theme variables
- `tools/generate-env.js`: generates environment files from `.env.local` and process variables
- `android/`: generated Capacitor Android project
- `docs/`: implementation and operational guides

## Architecture rules

- Use Angular standalone components and `bootstrapApplication`; do not introduce an application `AppModule`.
- Prefer `inject()` and `ApplicationConfig` provider patterns for new code.
- `ServicesModule` exists for Ionic Storage and selected existing providers. Do not expand it into an application module
  or move standalone page/component declarations into it.
- Keep route-level pages lazy-loaded with `loadComponent()` or `loadChildren()` as the existing routing does.
- Keep pages responsible for lifecycle coordination and presentation.
- Put reusable translation, Firebase, storage, speech, connectivity, platform, formatting, and validation behavior in
  services.
- Use `BehaviorSubject`/RxJS observables for shared UI state and unsubscribe subscriptions on component destruction.
- Preserve separate browser and native behavior. Check `Capacitor.isNativePlatform()` or the existing platform
  abstraction before changing status bars, safe areas, text-to-speech, navigation, or storage behavior.
- The app is primarily privacy-oriented: do not persist source text or translation output locally unless a requirement
  explicitly changes that behavior.

## Code conventions

- Follow strict TypeScript configuration and existing lint rules.
- Use PascalCase for classes, components, interfaces, and type aliases.
- Use camelCase for variables, methods, properties, and functions.
- Use ALL_CAPS for constants.
- Use meaningful names and small functions with one responsibility.
- Prefer `const`, arrow functions, template literals, and modern ES2022 syntax.
- Prefer semantic HTML and existing Ionic standalone components.
- Add contextual `console.error` messages for input, network, storage, Firebase, platform, and speech failures.
- Do not add `as any` unless a real third-party boundary requires it; prefer typed interfaces and Angular Fire wrappers.
- Keep comments limited to non-obvious lifecycle, external-service, or platform behavior.
- Keep source formatting consistent with existing files and the 120-character lint limit.

## Translation and quota behavior

- `TranslationGoogleTranslateService` owns Google Translation requests and language metadata.
- `FirebaseFirestoreService` and its wrapper/utils services own authentication, Firestore, and usage-data orchestration.
- Preserve the 100-character translation limit and five-target-language limit unless requirements explicitly change them.
- Preserve target-language filtering that excludes the selected base language.
- Preserve quota feedback and simulated translation behavior when the shared monthly quota is exhausted.
- Preserve character-count and target-language analytics, but do not store source text or translation results.
- Keep browser text-to-speech and native text-to-speech implementations separate through
  `TextToSpeechService` and the existing platform abstractions.

## Firebase and environment configuration

- Environment settings come from `src/environments/environment.ts` for development and
  `src/environments/environment.prod.ts` for production.
- `environment.ts`, `environment.prod.ts`, and `.env.local` may contain generated or sensitive configuration.
  Do not commit or expose real credentials.
- Update `src/environments/environment.template.ts`, `src/environments/environment.prod.template.ts`,
  `.env.local.template`, or `tools/generate-env.js` when adding a configuration variable.
- Run `npm run generate-env` after changing `.env.local`.
- `FirebaseCredentials.getFirebaseCredentials()` selects Firebase staging or production credentials.
- Emulator host selection belongs only in development/browser contexts.
- Do not connect production or native builds to localhost or `127.0.0.1` emulators.
- Firestore and callable Functions provider/emulator setup belongs in `app.config.ts`.
- Keep Firebase auth and Firestore orchestration in the existing Firebase services.
- Preserve emulator ports: Firestore `8080` and Functions `5001`.

## Local storage

- Use `LocalStorageService`; do not access Ionic Storage directly in components or other services.
- Wait for `Storage.create()` before the first get/set operation.
- Preserve persisted behavior for selected language, target languages, text-to-speech values, current user, and
  statistics display/month settings.
- Preserve fallback behavior for storage initialization failures and missing persisted values.
- Add focused unit tests when storage initialization or persisted-state behavior changes.

## Localization

- Store UI strings in `src/assets/i18n/en.json` and `src/assets/i18n/de.json`.
- Update both languages together for user-visible text.
- Use ngx-translate keys consistently; do not hard-code new English/German UI copy in templates.
- Preserve the fallback language behavior configured in `app.config.ts`.

## Testing

Frontend tests use Karma and Jasmine.

```bash
npm test
npm test -- --watch=false
npm test -- --watch=false --include='src/app/path/to/changed.spec.ts'
npm run test:coverage
npm run lint
npm run build
```

- Run the smallest focused spec that covers the changed behavior.
- Run the full suite for shared services, startup behavior, routing, storage, or platform changes.
- Follow Arrange-Act-Assert and keep tests independent and repeatable.
- Mock Firebase, Capacitor, browser APIs, storage, translation, and timers at the existing test boundaries.
- Do not change tests only to make an implementation pass.
- The backend has a separate Vitest suite in the backend repository.

## Development and build workflow

```bash
npm install
npm run generate-env
npm start
npm run lint
npm run build
```

`npm start` serves the development configuration at the Angular CLI URL (normally `http://localhost:4200/`).
`npm run start:prod` serves the production configuration.
`npm run build:watch` is available for continuous development builds.

For emulator work:

```bash
npm run emulators:start
```

This frontend package may start the local Firebase emulator suite, but Cloud Functions implementation and backend
emulator configuration remain in the separate backend repository.

Before Android release work:

```bash
npm run generate-env
npm run build
npx cap sync android
npx cap open android
```

- Confirm `USE_FIREBASE_EMULATOR=false` or equivalent production configuration before a release.
- Do not hand-edit `www/` or generated Android web assets.
- Preserve Android Gradle and Capacitor configuration unless the task explicitly requires a platform upgrade.
- Use the existing documentation under `docs/upload-to-google-playstore/` and `docs/mobile-installation-guide.md`
  for release steps.

## Commit messages

Use Conventional Commit format:

```text
<type>[optional scope]: <imperative summary>

- <changed behavior or implemented improvement>
- <second change>
- <third change>
- <validation result>
```

Use lowercase types such as `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`, `build`, or `ci`.
Keep the summary concise and imperative, and use a hyphen with a leading capital for each body bullet.
Do not create a commit unless the user asks.

## Generated and sensitive files

- Do not commit `.env`, `.env.local`, generated environment files, keystores, or Android signing properties.
- Do not commit Firebase credentials or other secrets.
- Commit `package-lock.json` together with dependency manifest changes.
- Use npm to change dependencies.
- Do not expose real environment values in documentation or generated diffs.

## Documentation

- Put project guides in `docs/`.
- Update `docs/README.md` when adding or moving a guide.
- Update the root `README.md` for project-wide setup or architecture changes.
- Keep Markdown factual, concise, present-tense, and based on commands available in `package.json`.
- Use active voice and working relative links.
- Do not document secret values or Firebase credentials.
- When changing source structure documented by the README, keep the structure section accurate.

## Change checklist

Before completing a code change:

- identify and run the smallest relevant test
- run `npm run lint` for TypeScript, HTML, or SCSS changes
- run `npm run build` for environment, routing, Firebase, or production configuration changes
- run `npx cap sync android` for web asset or Capacitor plugin changes
- verify browser and native behavior for platform, authentication, storage, routing, speech, or Firebase changes
- verify English and German translations for user-visible copy
- verify no secrets or generated environment files are included
- update directly related documentation
