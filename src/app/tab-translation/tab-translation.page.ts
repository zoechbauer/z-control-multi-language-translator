import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonRow,
  IonIcon,
  IonTextarea,
  IonAccordion,
  IonAccordionGroup,
  IonItem,
  IonLabel,
} from '@ionic/angular/standalone';
import { AsyncPipe, NgIf } from '@angular/common';
import { Subscription } from 'rxjs';

import { HeaderComponent } from '../ui/components/header/header.component';
import { Tab, ToastAnchor } from '../shared/enums';
import { AppConstants } from '../shared/app.constants';
import { DeviceInfo } from '../shared/firebase-firestore.interfaces';
import { UtilsService } from '../services/utils.service';
import { LocalStorageService } from '../services/local-storage.service';
import { TranslationGoogleTranslateService } from '../services/translation-google-translate.service';
import { ToastService } from '../services/toast.service';
import { TextSpeechService } from '../services/text-to-speech.service';
import { FirebaseFirestoreUtilsService } from '../services/firebase-firestore-utils.service';
import { DeviceUtils } from '../services/device-utils.service';
import { ConnectivityService } from '../services/connectivity.service';
import { UserStatisticComponent } from '../ui/components/user-statistic/user-statistic.component';
import { SpinnerComponent } from '../ui/components/spinner/spinner.component';

interface TranslationResult {
  [lang: string]: string;
}

interface Translation {
  language: string;
  translatedText: string;
}

@Component({
  selector: 'app-tab-translation',
  templateUrl: 'tab-translation.page.html',
  styleUrls: ['tab-translation.page.scss'],
  imports: [
    IonLabel,
    IonItem,
    IonIcon,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonCol,
    IonContent,
    IonGrid,
    IonIcon,
    IonRow,
    IonTextarea,
    IonAccordionGroup,
    IonAccordion,
    FormsModule,
    HeaderComponent,
    TranslatePipe,
    AsyncPipe,
    NgIf,
    UserStatisticComponent,
    SpinnerComponent,
  ],
})
export class TabTranslationPage implements OnInit, OnDestroy {
  translate = inject(TranslateService);
  localStorage = inject(LocalStorageService);
  readonly utilsService = inject(UtilsService);
  readonly ttsService = inject(TextSpeechService);
  private readonly googleTranslateService = inject(
    TranslationGoogleTranslateService
  );
  private readonly toastService = inject(ToastService);
  private readonly firestoreUtilsService = inject(
    FirebaseFirestoreUtilsService
  );
  private readonly connectivityService = inject(ConnectivityService);

  Tab = Tab;
  text: string = '';
  baseLang: string = 'de';
  baseLangString: string = 'Deutsch (de)';
  translations: Translation[] = [];
  selectedLanguages: string[] = [];
  textareaDisabled: boolean = false;
  translateBtnDisabled: boolean = false;
  clearBtnDisabled: boolean = false;
  speakBtnDisabled: boolean = false;
  cardInputVisible: boolean = true;
  cardResultsVisible: boolean = false;
  settingsIcon: string = '<ion-icon name="settings-outline"></ion-icon>';
  isLoading = false;

  private readonly subscriptions: Subscription[] = [];

  /**
   * Retrieves the maximum input length for the translation text area.
   * @returns {number} The maximum input length.
   */
  get maxInputLength(): number {
    return AppConstants.maxInputLength;
  }

  /**
   * Retrieves the maximum number of target languages allowed.
   * @returns {number} The maximum number of target languages.
   */
  get maxTargetLanguages(): number {
    return AppConstants.maxTargetLanguages;
  }

  /**
   * Retrieves the label for the toggle button based on the visibility 
   * of the input and results cards.
   * @returns {string} The toggle button label.
   */
  get toggleButtonLabel(): string {
    return this.cardInputVisible
      ? this.translate.instant('TRANSLATE.CARD.BUTTON.TOGGLE_CARD_RESULTS')
      : this.translate.instant('TRANSLATE.CARD.BUTTON.TOGGLE_CARD_INPUT');
  }

  /**
   * Determines whether to show the translation result entered text card 
   * based on device orientation and card visibility.
   * @returns {boolean} True if the card should be shown, false otherwise.
   */
  get showTranslationResultEnteredTextCard(): boolean {
    if (!this.cardResultsVisible) return false;
    if (this.utilsService.isSmallDevice) {
      return this.utilsService.isPortrait;
    }
    return true;
  }

  /**
   * Retrieves the device information.
   * @returns {DeviceInfo} The device information object.
   */
  get deviceInfos(): DeviceInfo {
    return DeviceUtils.getDeviceInfo();
  }

  isContingentExceeded: boolean = false;

  /**
   * Initializes the component, setting up event listeners, subscriptions, and form controls.
   */
  ngOnInit() {
    this.isLoading = true;
    this.utilsService.showOrHideIonTabBar();
    this.setupEventListeners();
    this.setupSubscriptions();
    void this.updateIsContingentExceeded().then(() => {
      this.initFormControls();
      this.getTranslationPlaceholder();
      this.isLoading = false;
    });
  }

  /**
   * Updates the contingent exceeded status by querying the Firestore service.
   */
  private async updateIsContingentExceeded() {
    this.isContingentExceeded =
      await this.firestoreUtilsService.isContingentExceeded();
  }

  /**
   * Retrieves the placeholder text for the translation input area.
   * @returns {string} The placeholder text.
   */
  getTranslationPlaceholder(): string {
    return this.translate.instant('TRANSLATE.CARD.PLACEHOLDER.INPUT_TEXT', {
      baseLanguage: this.baseLangString.substring(
        0,
        this.baseLangString.indexOf(' (')
      ),
    });
  }

  /**
   * Handles input events in the translation textarea, enabling relevant buttons.
   */
  onTextareaInput(): void {
    this.enableButtons();
  }

  /**
   * Translates the input text or simulates translation based on contingent status and settings.
   * Handles UI updates and error handling.
   */
  async translateTextOrSimulate(): Promise<void> {
    this.isLoading = true;
    // if contingent is exceeded, simulate translation and show toast
    await this.updateIsContingentExceeded();

    // Early exit if no text or no target languages
    if (!this.text.trim() || this.selectedLanguages.length === 0) {
      this.toastService.showToast(
        this.translate.instant(
          'TRANSLATE.CARD_RESULTS.TOAST.NO_TEXT_OR_LANGUAGES'
        ),
        ToastAnchor.TranslatePage
      );
      this.isLoading = false;
      return;
    }
    if (TranslationGoogleTranslateService.SIMULATE_TRANSLATION) {
      this.simulateTranslateText();
      this.toggleCard();
      this.isLoading = false;
      return;
    }
    if (this.isContingentExceeded) {
      this.simulateTranslationOnContingentExceeded();
      this.toggleCard();
      this.isLoading = false;
      return;
    }
    this.disableFormControls();

    // Call secure cloud function for contingent check, update, and translation
    try {
      const translations =
        await this.googleTranslateService.secureTranslateCloudFunction(
          this.text,
          this.baseLang,
          this.selectedLanguages
        );
      if (!translations) {
        this.simulateTranslationOnContingentExceeded();
        this.toggleCard();
        this.isLoading = false;
        return;
      }
      this.translations = Object.entries(translations).map(
        ([language, translatedText]) => ({
          language,
          translatedText: String(translatedText),
        })
      );
      this.firestoreUtilsService.requestStatisticsRefresh();

      this.toggleCard();
    } catch (error: any) {
      if (error?.message?.includes('contingent')) {
        this.simulateTranslationOnContingentExceeded();
        this.toggleCard();
      } else {
        console.error('Translation error:', error);
        this.toastService.showToast(
          this.translate.instant('TRANSLATE.CARD_RESULTS.TOAST.ERROR'),
          ToastAnchor.TranslatePage
        );
      }
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Simulates translation when the contingent limit is exceeded, showing a toast notification.
   */
  private simulateTranslationOnContingentExceeded(): void {
    this.toastService.showToast(
      this.translate.instant(
        'TRANSLATE.CARD_RESULTS.TOAST.CONTINGENT_EXCEEDED'
      ),
      ToastAnchor.TranslatePage
    );
    this.simulateTranslateText();
  }

  /**
   * Simulates the translation of the input text for the selected languages.
   * Updates the translations and input text with simulation results.
   */
  private simulateTranslateText(): void {
    if (!this.text.trim()) {
      return;
    }
    this.disableFormControls();

    this.googleTranslateService
      .getTranslations(
        this.googleTranslateService.simulateTranslateText.bind(
          this.googleTranslateService
        ),
        this.text,
        this.baseLang,
        this.selectedLanguages
      )
      .subscribe((results: Translation[]) => {
        this.translations = results;
        this.text = this.translate.instant(
          'TRANSLATE.CARD_RESULTS.SIMULATION.INPUT'
        );
      });
  }

  /**
   * Speaks the given text using the text-to-speech service for the specified language.
   * @param text The text to speak.
   * @param lang The language code for the speech.
   */
  async speak(text: string, lang: string) {
    if (this.speakBtnDisabled) {
      return;
    }
    try {
      this.speakBtnDisabled = true;
      await this.ttsService.speak(text, lang);
    } catch (err) {
      this.toastService.showToast(
        this.translate.instant(
          'TRANSLATE.CARD_RESULTS.TOAST.SPEAK_NOT_SUPPORTED'
        ),
        ToastAnchor.TranslatePage
      );
      console.error('TTS error:', err);
    } finally {
      this.speakBtnDisabled = false;
    }
  }

  /**
   * Clears the translation input and resets form controls.
   */
  clear(): void {
    this.initFormControls();
  }

  /**
   * Determines the number of rows for the translation textarea based on screen size.
   * @returns {string} The number of rows for the textarea.
   */
  getTextareaRows(): string {
    return this.utilsService.isSmallScreen ? '4' : '2';
  }

  /**
   * Toggles the visibility of the input and results cards.
   */
  toggleCard(): void {
    this.cardInputVisible = !this.cardInputVisible;
    this.cardResultsVisible = !this.cardResultsVisible;
  }

  /**
   * Sets up event listeners for the page, such as window resize events.
   */
  private setupEventListeners(): void {
    window.addEventListener('resize', () => {
      this.utilsService.showOrHideIonTabBar();
    });
  }

  /**
   * Sets up subscriptions to various observables for language and connectivity changes.
   */
  private setupSubscriptions() {
    this.subscriptions.push(
      this.localStorage.selectedLanguage$.subscribe((lang) => {
        this.translate.use(lang);
        this.translate.setFallbackLang(lang);
        this.baseLang = lang;
      }),
      this.localStorage.selectedLanguageName$.subscribe((name) => {
        this.baseLangString = name;
      }),
      this.localStorage.targetLanguages$.subscribe((langs) => {
        this.selectedLanguages = langs;
        this.initFormControls();
      }),
      this.connectivityService.offlineChanged$.subscribe(() => {
        this.enableButtons();
      })
    );
  }

  /**
   * Initializes the form controls to their default states.
   */
  private initFormControls(): void {
    this.textareaDisabled = this.selectedLanguages.length === 0;
    this.clearBtnDisabled = true;
    this.translateBtnDisabled = true;
    this.translations = [];
    this.text = '';
    this.cardInputVisible = true;
    this.cardResultsVisible = false;
    this.speakBtnDisabled = false;
  }

  /**
   * Disables the form controls, typically used when the app is offline or in an error state.
   */
  private disableFormControls(): void {
    this.textareaDisabled = true;
    this.clearBtnDisabled = false;
    this.translateBtnDisabled = true;
  }

  /**
   * Enables or disables the action buttons based on the current text and connectivity status.
   */
  enableButtons(): void {
    const hasText = this.text.trim().length > 0;
    this.translateBtnDisabled = !hasText || this.connectivityService.isOffline;
    this.clearBtnDisabled = !hasText;
    this.speakBtnDisabled = !hasText || this.connectivityService.isOffline;
  }

  /**
   * Handles changes in the accordion group, triggering a statistics refresh if necessary.
   * @param event The custom event containing the accordion change details.
   * @param content The IonContent associated with the accordion.
   */
  onAccordionGroupChange(event: CustomEvent, content: IonContent) {
    const accordionValue = event?.detail?.value;
    if (accordionValue) {
      this.firestoreUtilsService.requestStatisticsRefresh();
    }
  }

  /**
   * Cleans up subscriptions and other resources when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
