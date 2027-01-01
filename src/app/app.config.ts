import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  RouteReuseStrategy,
  withPreloading,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { Capacitor } from '@capacitor/core';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import {
  provideFirestore,
  getFirestore,
  connectFirestoreEmulator,
} from '@angular/fire/firestore';
import {
  connectFunctionsEmulator,
  getFunctions,
  provideFunctions,
} from '@angular/fire/functions';

import { routes } from './app-routes';
import { ServicesModule } from './services.module';
import { FirebaseCredentials } from './services/firebase-credentials';
import { environment } from '@env/environment';
import { networkErrorInterceptor } from './interceptors/network-error.interceptor';

/**
 * Determine if Firebase emulators should be used.
 * Emulators are allowed only in non-production builds
 */
function useEmulator(): boolean {
  if (environment.production) {
    return false;
  }
  return environment.app?.useFirebaseEmulator ?? false;
}

/**
 * Resolve the emulator host based on runtime location.
 * Extend this function if you need additional host mappings (emulators, emulator over adb, etc).
 */
function resolveEmulatorHost(): string | undefined {
  if (!useEmulator()) return undefined;

  const host = globalThis.location?.hostname ?? '';

  if (host === 'localhost' || host === '127.0.0.1') {
    return Capacitor.isNativePlatform() ? undefined : '127.0.0.1';
  }

  // Example: developer device LAN IP mapping kept from original logic
  if (host === '10.0.0.68') {
    return '10.0.0.68';
  }

  return undefined;
}

/**
 * Create and return Firebase providers.
 * This keeps emulator wiring isolated from the top-level provider list.
 */
function createFirebaseProviders() {
  const emulatorHost = resolveEmulatorHost();

  const firestoreProvider = provideFirestore(() => {
    const firestore = getFirestore();
    if (emulatorHost) {
      console.log('Connecting to Firestore emulator with host:', emulatorHost);
      connectFirestoreEmulator(firestore, emulatorHost, 8080);
    }
    return firestore;
  });

  const functionsProvider = provideFunctions(() => {
    const functions = getFunctions();
    if (emulatorHost) {
      console.log('Connecting to Functions emulator with host:', emulatorHost);
      connectFunctionsEmulator(functions, emulatorHost, 5001);
    }
    return functions;
  });

  return [firestoreProvider, functionsProvider];
}

/**
 * Application configuration for the Ionic Angular app, including routing,
 * HTTP client, translation, and Firebase setup.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({
      // all ionic services are now available for injection
      mode: 'md',
    }),
    provideHttpClient(withInterceptors([networkErrorInterceptor])),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    importProvidersFrom(ServicesModule),
    provideTranslateService({ fallbackLang: 'de' }),
    ...provideTranslateHttpLoader({
      prefix: './assets/i18n/',
      suffix: '.json',
    }),
    provideFirebaseApp(() =>
      initializeApp(FirebaseCredentials.getFirebaseCredentials()),
    ),
    provideAuth(() => getAuth()),
    // Firebase service providers (firestore + functions). Emulator wiring is isolated in createFirebaseProviders().
    ...createFirebaseProviders(),
  ],
};