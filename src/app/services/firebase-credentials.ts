import { Injectable } from '@angular/core';

import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FirebaseCredentials {
  /**
   * Selects the Firebase configuration for the current environment.
   * Staging credentials are allowed only in non-production builds.
   * @returns The Firebase configuration for production or local development.
   */
  static getFirebaseCredentials() {
    if (environment.production) {
      return environment.firebase;
    }

    return environment.app?.useStagingFunctions
      ? environment.firebaseStaging
      : environment.firebase;
  }
}
