import { CommonModule, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAccordion,
  IonItem,
  IonLabel,
  ModalController,
  IonIcon,
} from '@ionic/angular/standalone';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import {
  GoogleLanguage,
  TranslationGoogleTranslateService,
} from '@app/services/translation-google-translate.service';
import { AppConstants } from '@app/shared/app.constants';
import { LocalStorageService } from '@app/services/local-storage.service';
import { LanguageMultiSelectComponent } from '../language-multi-select/language-multi-select.component';
import { SpinnerComponent } from '../spinner/spinner.component';

@Component({
  selector: 'app-target-languages-accordion',
  templateUrl: './target-languages-accordion.component.html',
  standalone: true,
  imports: [
    IonIcon,
    IonAccordion,
    IonItem,
    IonLabel,
    TranslateModule,
    CommonModule,
    FormsModule,
    NgIf,
    SpinnerComponent,
  ],
})
export class TargetLanguagesAccordionComponent implements OnInit, OnDestroy {
  translate = inject(TranslateService);
  readonly localStorage = inject(LocalStorageService);
  private readonly googleTranslateService = inject(TranslationGoogleTranslateService);
  private readonly modalController = inject(ModalController);

  @Input() lang!: string;
  @Output() ionChange = new EventEmitter<string[]>();

  targetLanguages: GoogleLanguage[] = [];
  selectedTargetLanguageCodes: string[] = [];
  isLoading = false;
  private readonly subscriptions: Subscription[] = [];

  /**
   * Returns the maximum number of target languages allowed.
   */
  get maxTargetLanguages(): number {
    return AppConstants.maxTargetLanguages;
  }

  /**
   * Initializes the component by loading selected target languages and supported languages.
   */
  ngOnInit(): void {
    this.loadSelectedTargetLanguages();
    this.loadSupportedLanguagesWithoutBaseLanguage();
  }

  /**
   * Opens the language selection modal for choosing target languages.
   */
  async openLanguageSelect(): Promise<void> {
    this.isLoading = true;
    const modal = await this.modalController.create({
      component: LanguageMultiSelectComponent,
      componentProps: {
        baseLang: this.lang,
        allLanguages: this.targetLanguages,
        selectedCodes: this.selectedTargetLanguageCodes,
        maxSelection: this.maxTargetLanguages,
      },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss<string[]>();
    if (data) {
      this.selectedTargetLanguageCodes = data;
      this.ionChange.emit(this.selectedTargetLanguageCodes);
    }
    this.isLoading = false;
  }

  /**
   * Loads the selected target languages from local storage.
   */
  private loadSelectedTargetLanguages(): void {
    this.subscriptions.push(
      this.localStorage.targetLanguages$.subscribe((langs: string[]) => {
        this.selectedTargetLanguageCodes = langs;
      })
    );
  }

  /**
   * Loads the supported languages excluding the base language.
   */
  private loadSupportedLanguagesWithoutBaseLanguage(): void {
    this.subscriptions.push(
      this.googleTranslateService
        .getSupportedLanguagesWithLangCodeInName(this.lang)
        .subscribe((langs) => {
          this.targetLanguages = langs.filter(
            (lang) => lang.language !== this.lang
          );
        })
    );
  }

  /**
   * Cleans up subscriptions and other resources when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
