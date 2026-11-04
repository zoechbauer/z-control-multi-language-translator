import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import {
  IonToolbar,
  IonTitle,
  IonHeader,
  IonIcon,
  IonButton,
  IonContent,
  IonButtons,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

import { LocalStorageService } from '@app/services/local-storage.service';
import { UtilsService } from '@app/services/utils.service';
import { AppConstants } from '@app/shared/app.constants';

@Component({
  selector: 'app-get-help',
  templateUrl: './get-help.component.html',
  styleUrls: ['./get-help.component.scss'],
  imports: [
    IonButtons,
    IonContent,
    IonButton,
    IonIcon,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
  ],
})
export class HelpModalComponent implements OnInit, OnDestroy {
  readonly utilsService = inject(UtilsService);
  private readonly modalController = inject(ModalController);
  private readonly translate = inject(TranslateService);
  private readonly localStorage = inject(LocalStorageService);

  // Optional: ID of the section to scroll to when the modal opens (e.g., 'floating-keyboard' or 'web-version')
  @Input() scrollToSection?: string;

  readonly scrollToTopObj = {
    id: 'toc-DE',
    text: this.translate.instant('SCROLL_TO_TOP_DE'),
  };
  selectedLanguage: string = 'de';
  isPortrait = this.utilsService.isPortrait;
  private langSub?: Subscription;

  /**
   * Returns the maximum input length allowed.
   */
  get maxInputLength() {
    return AppConstants.maxInputLength;
  }

  /**
   * Returns the maximum number of target languages allowed.
   */
  get maxTargetLanguages() {
    return AppConstants.maxTargetLanguages;
  }

  /**
   * Returns the maximum number of free translation characters allowed per month.
   */
  get maxFreeTranslateCharsLengthPerMonth() {
    return AppConstants.maxFreeTranslateCharsPerMonth;
  }

  /**
   * Returns whether the app is running in native mode.
   */
  get isNative(): boolean {
    return this.utilsService.isNative;
  }

  /**
   * Handles orientation changes and updates the portrait mode status.
   */
  private readonly orientationListener = () => {
    this.isPortrait = this.utilsService.isPortrait;
  };

  /**
   * Initializes the component and sets up necessary event listeners.
   */
  ngOnInit() {
    // Scroll to specific section if provided
    if (this.scrollToSection) {
      setTimeout(() => {
        this.utilsService.scrollToElement(this.scrollToSection!);
      }, 500); // Delay to ensure modal is fully rendered
    }

    this.langSub = this.localStorage.selectedLanguage$.subscribe((lang) => {
      this.selectedLanguage = lang;
      this.setScrollToTopObj();
    });

    window.addEventListener('resize', this.orientationListener);
    window.addEventListener('orientationchange', this.orientationListener);
    this.orientationListener();
  }

  /**
   * Sets the scroll-to-top object based on the selected language.
   */
  private setScrollToTopObj() {
    if (this.selectedLanguage === 'de') {
      this.scrollToTopObj.id = 'toc-DE';
      this.scrollToTopObj.text = this.translate.instant('SCROLL_TO_TOP_DE');
    } else if (this.selectedLanguage === 'en') {
      this.scrollToTopObj.id = 'toc';
      this.scrollToTopObj.text = this.translate.instant('SCROLL_TO_TOP_EN');
    }
  }

  /**
   * Dismisses the modal.
   */
  async dismissModal() {
    await this.modalController.dismiss();
  }

  /**
   * Scrolls to the top of the content.
   */
  scrollToTop() {
    this.utilsService.scrollToElement(this.scrollToTopObj.id);
  }

  /**
   * Cleans up resources and removes event listeners when the component is destroyed.
   */
  ngOnDestroy() {
    this.langSub?.unsubscribe();
    window.removeEventListener('resize', this.orientationListener);
    window.removeEventListener('orientationchange', this.orientationListener);
  }
}
