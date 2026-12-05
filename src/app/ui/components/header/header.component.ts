import { Component, Input, inject, OnDestroy, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonTitle,
} from '@ionic/angular/standalone';
import { NgIf, AsyncPipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import { LogoType, Tab } from '@app/shared/enums';
import { UtilsService } from '@app/services/utils.service';
import { ConnectivityService } from '@app/services/connectivity.service';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [
    TranslateModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonTitle,
    NgIf,
    AsyncPipe,
    LogoComponent,
  ],
})
export class HeaderComponent implements OnInit, OnDestroy {
  translate = inject(TranslateService);
  readonly utilsService = inject(UtilsService);
  readonly connectivityService = inject(ConnectivityService);

  @Input() currentTab!: Tab;
  @Input() selectedTargetLanguages: string[] = [];
  LogoType = LogoType;
  Tab = Tab;
  showBackButton = false;
  subscriptions: Subscription[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this.utilsService.showBackButton$.subscribe((show) => {
        this.showBackButton = show;
      })
    );
  }

  /**
   * Determines if the screen size is considered large.
   * @returns True if the screen is large, false otherwise.
   */
  get isLargeScreen(): boolean {
    return !this.utilsService.isSmallScreen;
  }

  /**
   * Determines if the current tab is the Translate tab.
   * @returns True if on the Translate tab, false otherwise.
   */
  get onTranslateTab(): boolean {
    return this.currentTab === Tab.Translate;
  }

  /**
   * Determines if the current tab is the Settings tab.
   * @returns True if on the Settings tab, false otherwise.
   */
  get onSettingsTab(): boolean {
    return this.currentTab === Tab.Settings;
  }

  /**
   * Determines if the tabs bar should be hidden.
   * @returns True if the tabs bar should be hidden, false otherwise.
   */
  get hideTabsBar(): boolean {
    return !this.utilsService.isShowIonTabBar;
  }

  /**
   * Navigates to the settings tab.
   */
  async goToSettings() {
    await this.utilsService.navigateToTab(Tab.Settings);
  }

  /**
   * Navigates to the translate tab.
   */
  async goToTranslate() {
    await this.utilsService.navigateToTab(Tab.Translate);
  }

  /**
   * Navigates to the settings tab and opens the feedback section.
   */
  async goToSettingsAndOpenFeedback() {
    await this.utilsService.navigateToTabWithParams(Tab.Settings, {
      open: 'z-control',
    });
    setTimeout(() => {
      this.utilsService.logoClickedSub.next(true);
    }, 500);
  }

  /**
   * Opens the help modal.
   */
  openHelpModal(): Promise<void> {
    return this.utilsService.openHelpModal();
  }

  /**
   * Handles the back button click event.
   * @param event The click event.
   */
  goBack(event: Event) {
    this.utilsService.backButtonClickedSub.next(true);
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }
}
