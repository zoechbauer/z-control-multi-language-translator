import { Capacitor } from '@capacitor/core';
import { Component, OnInit, Renderer2, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

import { SafeAreaInsetsService } from './services/safe-area-insets.service';
import { environment } from '@env/environment';
import { SystemBarsService } from './services/system-bars.service';
import { FirebaseFirestoreService } from './services/firebase-firestore.service';
import { TextSpeechService } from './services/text-to-speech.service';
import { LocalStorageService } from './services/local-storage.service';
import { TranslateService } from '@ngx-translate/core';
import { CapacitorPlatformService } from './services/capacitor-platform.service';
import { ConnectivityService } from './services/connectivity.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly renderer = inject(Renderer2);
  private readonly safeAreaInsets = inject(SafeAreaInsetsService);
  private readonly systemBars = inject(SystemBarsService);
  private readonly firestoreService = inject(FirebaseFirestoreService);
  private readonly textSpeechService = inject(TextSpeechService);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly capacitorPlatformService = inject(CapacitorPlatformService);
  private readonly connectivityService = inject(ConnectivityService);

  isNativeApp = Capacitor.isNativePlatform();
  showTabsBar = environment.app.showTabsBar;

  /**
   * Initializes the application and sets up platform-specific configurations.
   */
  ngOnInit() {
    void this.initializeApp();
  }

  /**
   * Initialize the application by setting up platform-specific configurations,
   * initializing services, starting network monitoring, and managing the splash screen and status bar.
   * This method is called during the component's initialization phase (ngOnInit).
   */
  async initializeApp() {
    this.connectivityService.startMonitoring();

    if (this.isNativeApp) {
      this.renderer.addClass(document.body, 'native-app');

      await this.capacitorPlatformService.hideSplashScreen();
      await this.capacitorPlatformService.setStatusBarOverlay(false);
      this.safeAreaInsets.setSafeAreaInsetsFix();

      const isDarkMode = this.systemBars.getCurrentIsDarkMode();
      await this.systemBars.setBars(isDarkMode);

      await this.capacitorPlatformService.showStatusBar();
    } else {
      this.renderer.addClass(document.body, 'web-app');
    }

    await this.localStorageService.initializeServicesAsync(this.translate);
    await this.firestoreService.init();
    await this.textSpeechService.init();
  }
}
