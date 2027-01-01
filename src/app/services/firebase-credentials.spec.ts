import { TestBed } from '@angular/core/testing';
import { Capacitor } from '@capacitor/core';

import { environment } from 'src/environments/environment';
import { FirebaseCredentials } from './firebase-credentials';

describe('FirebaseCredentials', () => {
  let service: FirebaseCredentials;
  let environmentBackup: typeof environment;

  beforeEach(() => {
    environmentBackup = { ...environment };

    TestBed.configureTestingModule({});
    service = TestBed.inject(FirebaseCredentials);
  });

  afterEach(() => {
    Object.assign(environment, environmentBackup);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFirebaseCredentials', () => {
    it('should return staging credentials in a development web build', () => {
      environment.production = false;
      environment.app.useStagingFunctions = true;
      spyOn(Capacitor, 'isNativePlatform').and.returnValue(false);
      expect(FirebaseCredentials.getFirebaseCredentials()).toBe(environment.firebaseStaging);
    });

    it('should return staging credentials in a development native build', () => {
      environment.production = false;
      environment.app.useStagingFunctions = true;
      spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
      expect(FirebaseCredentials.getFirebaseCredentials()).toBe(environment.firebaseStaging);
    });

    it('should return production credentials in a production web build', () => {
      environment.production = true;
      environment.app.useStagingFunctions = true;
      spyOn(Capacitor, 'isNativePlatform').and.returnValue(false);
      expect(FirebaseCredentials.getFirebaseCredentials()).toBe(environment.firebase);
    });

    it('should return production credentials in a production native build', () => {
      environment.production = true;
      environment.app.useStagingFunctions = true;
      spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
      expect(FirebaseCredentials.getFirebaseCredentials()).toBe(environment.firebase);
    });

    it('should return production credentials when staging is disabled', () => {
      environment.production = false;
      environment.app.useStagingFunctions = false;
      expect(FirebaseCredentials.getFirebaseCredentials()).toBe(environment.firebase);
    });
  });
});
