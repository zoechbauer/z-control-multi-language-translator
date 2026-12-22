# New development notebook setup

This notebook is configured for this repository:

- Ionic 8
- Angular 20
- TypeScript 5.9
- Capacitor 8
- Firebase web integration
- Android builds with Gradle and Android Studio
- Windows 10/11, 64-bit

## 1. Short answer

**Continue the Android Studio setup wizard.** Do not abort it. Android Studio is
required for Android builds and device/emulator management. Complete the wizard
and install the SDK components listed below.

The old notebook used JDK 21 successfully and set these environment variables:

- `JAVA_HOME=C:\Program Files\Java\jdk-21.0.2`
- `ANDROID_HOME=C:\Users\hansz\AppData\Local\Android\Sdk`

JDK 21 is therefore the preferred setup for the new notebook. It is a known-working
JDK for this Android project and is also supported by Android Studio and Gradle.
JDK 17 remains the minimum compatible choice because the repository explicitly
uses Java 17 source/target compatibility. JDK 8 is too old and JDK 25 is unnecessary
for this project.

The repository uses Gradle 8.11.1. Android Studio may provide a bundled JDK. Use
JDK 21 for consistency with the old notebook, or JDK 17 if JDK 21 is unavailable.

## 2. Ordered installation list

Perform these steps in order.

### 2.1 Complete the already-running software

1. Finish the Android Studio setup wizard.
2. Install the standard/default SDK components offered by the wizard.
3. Do not create a new Android project. It is more important to configure the
   SDK for an existing Capacitor project.

### 2.2 Verify Git

Configure a user identity:

```powershell
git --version
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

Next, authenticate GitHub. The simplest method is to sign in from VS Code:

1. Open VS Code.
2. Open **Accounts** in the lower-left.
3. Sign in to GitHub.
4. Accept repository access only when required.

For command-line Git operations, Git Credential Manager can use the same sign-in:

```powershell
git credential-manager github login
```

An SSH key is optional; HTTPS with Git Credential Manager is sufficient.

### 2.3 Verify Node and npm

Volta is the preferred Node version manager on this machine. The following Node
version is already installed:

```powershell
volta --version
node --version
npm --version
```

Expected Node version: `22.21.1`.

If the Node version is missing or changed, install and pin it:

```powershell
volta install node@22.21.1
volta pin node@22.21.1
node --version
npm --version
```

Pinning the Node version in the project is useful to keep future clones consistent.

### 2.4 Install JDK 21

Use JDK 21 because it matches the old notebook's working `JAVA_HOME` configuration.
For example, install Eclipse Temurin 21:

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
```

Confirm the installation:

```powershell
java -version
```

Set `JAVA_HOME` and `PATH` explicitly if Java resolves to the wrong installation:

```powershell
$javaHome = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
[Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, "User")
$userPath = [Environment]::GetEnvironmentVariable("PATH", "User")
if ($userPath -notlike "*$javaHome\bin*") {
  [Environment]::SetEnvironmentVariable(
    "PATH",
    "$javaHome\bin;$userPath",
    "User"
  )
}
```

Open a new terminal after changing environment variables. Adjust `$javaHome` if
the JDK is installed in a different directory. JDK 17 is also acceptable, but JDK 21
is the recommended match to the old notebook.

The successfully tested JDK installation on the new notebook reports:

```text
JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot
java.home=C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot
```

### 2.5 Configure Android Studio SDK components

Open **Android Studio > Settings > Languages & Frameworks > Android SDK**.

Install:

| Component | Required setting |
|---|---|
| Android SDK Platform | API 36 |
| Android SDK Platform Tools | Latest |
| Android SDK Build Tools | Latest stable |
| Android SDK Command-line Tools | Latest |
| Android Emulator | Optional but recommended |

The repository currently targets:

- `compileSdkVersion`: 36
- `targetSdkVersion`: 36
- `minSdkVersion`: 24

For Android 7.0 and newer devices, API 24 is the minimum. A real device or
emulator API 36 is suitable for testing.

Set `ANDROID_HOME` or `ANDROID_SDK_ROOT` to the SDK directory shown in Android
Studio. It is commonly under:

```text
%LOCALAPPDATA%\Android\Sdk
```

The old notebook used:

```text
C:\Users\hansz\AppData\Local\Android\Sdk
```

Set the new notebook to the corresponding `%LOCALAPPDATA%\Android\Sdk` path:

```powershell
[Environment]::SetEnvironmentVariable(
  "ANDROID_HOME",
  "$env:LOCALAPPDATA\Android\Sdk",
  "User"
)
```

Add these directories to `PATH` only if needed:

```text
%ANDROID_SDK_ROOT%\platform-tools
%ANDROID_SDK_ROOT%\emulator
%ANDROID_SDK_ROOT%\cmdline-tools\latest\bin
```

### 2.6 Install project command-line tools

Ionic CLI and Firebase CLI are useful global tools. Angular CLI is already defined
locally in `package.json`, so it can be run with `npx ng`.

```powershell
npm install --global @ionic/cli
npm install --global firebase-tools
npm install --global @capacitor/cli
```

Firebase CLI authentication:

```powershell
firebase login
firebase projects:list
```

Verify tools:

```powershell
ionic --version
firebase --version
node --version
npm --version
npx ng version
```

Do not install an obsolete global Angular CLI package just to start this project;
the repository's local Angular CLI must control project builds.

### 2.7 Install VS Code extensions

Install these extensions in VS Code:

| Priority | Extension | Extension ID |
|---|---|---|
| Required | Angular Language Service | `angular.ng-template` |
| Required | ESLint | `dbaeumer.vscode-eslint` |
| Required | GitHub Copilot | `github.copilot` |
| Required | GitHub Copilot Chat | `github.copilot-chat` |
| Required | GitHub Pull Requests and Issues | `github.vscode-pull-request-github` |
| Recommended | SonarLint | `sonarsource.sonarlint-vscode` |
| Recommended | Error Lens | `usernamehw.errorlens` |
| Recommended | Code Spell Checker | `streetsidesoftware.code-spell-checker` |
| Optional | Firebase | `firebase.firebase-vscode` |
| Optional | GitLens | `eamodio.gitlens` |

Install with one command if desired:

```powershell
code --install-extension angular.ng-template
code --install-extension dbaeumer.vscode-eslint
code --install-extension github.copilot
code --install-extension github.copilot-chat
code --install-extension github.vscode-pull-request-github
code --install-extension sonarsource.sonarlint-vscode
code --install-extension usernamehw.errorlens
code --install-extension streetsidesoftware.code-spell-checker
code --install-extension firebase.firebase-vscode
code --install-extension eamodio.gitlens
```

Chrome or another Chromium browser is required for Karma tests and browser
debugging. Install Google Chrome if it is not already present.

## 3. Project setup

The existing `z-control-ionic-setup` repository can be cloned or opened directly.

### 3.1 Clone the repository

```powershell
mkdir C:\SOURCE-ACTIVE\ionic -Force
cd C:\SOURCE-ACTIVE\ionic
git clone https://github.com/zoechbauer/z-control-ionic-setup.git
cd z-control-ionic-setup
code .
```

If the repository is already on this computer, do not clone a second copy:

```powershell
cd C:\SOURCE-ACTIVE\ionic\z-control-ionic-setup
code .
```

### 3.2 Restore project dependencies

Use the lockfile so package versions reproduce the current project:

```powershell
npm ci
```

Do not run `npm install` for the initial restore unless `npm ci` reports a
lockfile/dependency problem.

### 3.3 Restore local configuration

Required private/local files are not committed. Never commit them.

Copy the template and enter the real values:

```powershell
Copy-Item .env.local.template .env.local
```

Obtain Firebase web configuration from the Firebase project. Then generate the
Angular environment files:

```powershell
npm run generate-env
```

For Android, also restore these files if you already have them:

- `android/app/google-services.json`
- `android/keystore.properties`
- the release keystore `.jks` or `.keystore` file
- `android/local.properties` if it contains machine-specific SDK location

The repository's `android/local.properties` and signing files must never be
committed. For a clean test build, `google-services.json` is only needed if the
app requires Firebase on Android.

### 3.4 Verify the web app

```powershell
npm run generate-env
npm run start
```

Open `http://localhost:4200/`. Stop the server with `Ctrl+C`.

Useful checks:

```powershell
npm run build
npm run lint
npm run test:coverage
```

## 4. Android setup

### 4.1 Sync the web app into Android

From the project root:

```powershell
npm run build
npx cap sync android
```

Use `npm run start:prod` for a production-mode web build test. For a standard
Android deployment, build and sync with the commands above.

### 4.2 Open the native project

```powershell
npx cap open android
```

In Android Studio:

1. Wait for Gradle sync to finish.
2. Accept SDK prompts if Android Studio requests a missing package.
3. Confirm that Gradle uses JDK 21 or JDK 17:
   **Settings > Build, Execution, Deployment > Build Tools > Gradle**.
4. Select a physical USB device or start an emulator.
5. Click **Run**.

The native project uses:

- Gradle Wrapper: 8.11.1
- Android Gradle Plugin: 8.10.1
- Application ID: `at.zcontrol.zoe.ionicsetup`
- Namespace: `at.zcontrol.zoe.ionicsetup`

### 4.3 Device setup

For a physical Android phone:

1. Enable **Developer options**.
2. Enable **USB debugging**.
3. Connect with a USB cable.
4. Accept the debugging certificate on the phone.
5. Confirm the device appears in Android Studio.

For an emulator:

1. Open **Device Manager** in Android Studio.
2. Create or start an API 36 emulator.
3. Use the emulator only for development; API 24 is the project's minimum.

### 4.4 Clean Android build

Use this sequence when native or web assets are stale:

```powershell
Remove-Item -Recurse -Force android\app\build, android\build, www -ErrorAction SilentlyContinue
npm run build
npx cap sync android
npx cap open android
```

Then in Android Studio, use:

- **Build > Clean Project**
- **Build > Rebuild Project**

For live reload from the Android app:

```powershell
npx ionic cap run android --external --livereload
```

## 5. Firebase setup

Install and authenticate Firebase CLI as described above. For Firebase functions,
work from the separate `z-control-backend-functions` repository; emulator and
deployment instructions belong there.

For this frontend repository:

1. Restore `.env.local`.
2. Run `npm run generate-env`.
3. Run `npm run start`.
4. Start the backend emulators from the backend repository.
5. Set `USE_FIREBASE_EMULATOR=true` locally only if the app is configured to use
   emulator connections.

Do not store service-account JSON files or private signing keys in Git.

## 6. Verification checklist

Confirm each item before considering setup complete:

- [ ] `node --version` prints `v22.21.1`.
- [ ] `npm ci` completes.
- [ ] `npx ng version` shows Angular 20.
- [ ] `ionic --version` works.
- [ ] `.env.local` exists locally and `npm run generate-env` succeeds.
- [ ] `npm run start` opens the app.
- [ ] Android Studio has SDK Platform 36.
- [ ] `JAVA_HOME` points to JDK 21 or JDK 17.
- [ ] Android Studio Gradle JDK is JDK 21 or JDK 17.
- [ ] `npx cap sync android` succeeds.
- [ ] Android Studio opens the project and Gradle sync succeeds.
- [ ] A device or emulator appears and the app runs.
- [ ] GitHub authentication works in VS Code and Git.
- [ ] Private keys and environment files are excluded from Git.

## 7. Troubleshooting the initial setup

Deprecation warnings during global Ionic, Firebase, or Capacitor installation are
not, by themselves, setup failures. The `npm ci` step is the authoritative restore
for this repository because dependencies are locked in `package-lock.json`.

If `npx ng version` reports that npm could not determine an executable:

```powershell
npm ci
npx ng version
```

Do not fix this by installing a different global Angular CLI version. Angular CLI
must use the local version declared in the repository.

If `ionic cap open android` reports a non-zero subprocess exit, verify the project
first with the local Capacitor CLI:

```powershell
npx cap --version
npx cap sync android
npx cap open android
```

For this repository, the successful sequence was:

```powershell
npm ci
npm run generate-env
npx ng version
npx cap sync android
npx cap open android
```

Both `npx ng version` and `npx cap sync android` completed successfully with JDK 21
and Android SDK 36. The current Android Studio SDK location is:

```text
C:\Users\hansz\AppData\Local\Android\Sdk
```

Do not run `npm audit fix --force` during initial setup. It may introduce breaking
dependency upgrades. Review audit findings separately after the application builds.

## 8. Reference

- Project scripts: `package.json`
- Ionic configuration: `ionic.config.json`
- Capacitor application ID/configuration: `capacitor.config.ts`
- Environment template: `.env.local.template`
- Android SDK versions: `android/variables.gradle`
- Android Gradle Plugin: `android/build.gradle`
- Gradle Wrapper: `android/gradle/wrapper/gradle-wrapper.properties`
- Android signing configuration: `android/app/build.gradle`
- VS Code recommendations: `.vscode/extensions.json`
- Environment setup instructions: `docs/firebase-config-enviroment-files.md`
- Android clean build guide: `docs/clean-android-build-step-by-step.md`
