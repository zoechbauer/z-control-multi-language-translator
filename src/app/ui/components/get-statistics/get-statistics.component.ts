import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import {
  IonGrid,
  IonCol,
  IonRow,
  IonIcon,
  IonButton,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
  IonSearchbar,
} from '@ionic/angular/standalone';
import {
  NgFor,
  NgIf,
  NgTemplateOutlet,
  DecimalPipe,
  JsonPipe,
} from '@angular/common';
import { Subscription } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { LogoComponent } from '../logo/logo.component';
import { AllMonthsOption, DisplayMode, LogoType } from '@app/shared/enums';
import { FirebaseFirestoreService } from '@app/services/firebase-firestore.service';
import { environment } from '@env/environment';
import {
  FirestoreContingentData,
  DisplayedUserStatistics,
  StatisticsData,
  UserStatisticsSummary,
  DisplayedUserStatisticsRow,
} from '@app/shared/firebase-firestore.interfaces';
import { UtilsService } from '@app/services/utils.service';
import { LocalStorageService } from '@app/services/local-storage.service';
import { FirebaseFirestoreUtilsService } from '@app/services/firebase-firestore-utils.service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-get-statistics',

  templateUrl: './get-statistics.component.html',
  styleUrls: ['./get-statistics.component.scss'],
  standalone: true,
  imports: [
    IonSearchbar,
    IonButton,
    IonRow,
    IonCol,
    NgIf,
    NgFor,
    JsonPipe,
    NgTemplateOutlet,
    DecimalPipe,
    TranslateModule,
    IonGrid,
    IonIcon,
    IonRadioGroup,
    IonRadio,
    IonSelect,
    IonSelectOption,
    LogoComponent,
    SpinnerComponent,
    FormsModule,
  ],
})
export class GetStatisticsComponent implements OnInit, OnDestroy {
  private readonly translate = inject(TranslateService);
  private readonly firestoreService = inject(FirebaseFirestoreService);
  private readonly firestoreUtilsService = inject(FirebaseFirestoreUtilsService);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly utilsService = inject(UtilsService);

  @Input() lang!: string;

  LogoType = LogoType;
  DisplayMode = DisplayMode;
  displayMode: DisplayMode = DisplayMode.User;
  selectedDisplayMode: DisplayMode = DisplayMode.User;
  currentUserUid: string | null = null;
  isProgrammerDevice: boolean = false;
  filterSelectedMonth: string = '';
  selectedMonthForStatisticsSections: string = '';
  allFilterMonthValues: string[] = [];
  searchTerm: string = '';
  platformFilter: 'all' | 'web' | 'native' = 'all';
  onlyExceeded = false;
  showRawDebugDetails = false;
  showDisplayedValuesDetail = false;
  showTranslationStatisticsDetail = false;
  showUserMappingDetail = false;
  showProgrammerDevicesDetail = false;

  // Statistics data
  isLoading = true;
  contingentData: FirestoreContingentData | null = null;
  isStopped = false;
  totalCharCount = 0;
  allUsersCharCount = 0;
  totalLimit = 0;
  totalBuffer = 0;
  totalRemaining = 0;
  userLimit = 0;
  userStatisticsSummaryData: UserStatisticsSummary[] = [];
  filteredUserStatsRows: DisplayedUserStatisticsRow[] = [];
  private allUserStatsRows: DisplayedUserStatisticsRow[] = [];
  private readonly subscriptions: Subscription[] = [];
  private _statisticsData: StatisticsData | null = null;
  private isPortrait = true;

  /**
   * Returns the statistics data for the component.
   */
  get statisticsData(): StatisticsData | null {
    return this._statisticsData;
  }

  /**
   * Returns the tooltip text for the current display mode.
   */
  get displayModeTooltip(): string {
    return this.displayMode === DisplayMode.Programmer
      ? this.translate.instant(
          'SETTINGS.STATISTICS.DISPLAY_MODE_PROGRAMMER_TOOLTIP'
        )
      : this.translate.instant('SETTINGS.STATISTICS.DISPLAY_MODE_USER_TOOLTIP');
  }

  /**
   * Sets the statistics data for the component and updates the displayed user statistics rows.
   */
  set statisticsData(value: StatisticsData | null) {
    this._statisticsData = value;
    this.allUserStatsRows = (value?.displayedUserStatistics ?? []).map(
      (userStat) => ({
        ...userStat,
        formattedLastActivityDate: this.getFormatDateTime(
          userStat.lastTranslationDate ?? userStat.userCreatedAt
        ),
        isCurrentUser: this.isCurrentUser(userStat.userId),
      })
    );
    this.applyUserStatsFilter();
  }

  /**
   * Returns whether the column should be hidden based on the current orientation.
   */
  get hideColumn(): boolean {
    return this.isPortrait;
  }

  /**
   * Returns whether the column should be hidden if the display mode is User or the orientation is portrait.
   */
  get hideColumnIfUserOrPortrait(): boolean {
    return this.isPortrait || this.displayMode === DisplayMode.User;
  }

  /**
   * Returns whether the app is running in a native environment.
   */
  get isNative(): boolean {
    return this.utilsService.isNative;
  }

  /**
   * Returns whether the app is running with the Firebase emulator.
   */
  get isFirebaseEmulator(): boolean {
    return environment.app.useFirebaseEmulator;
  }

  /**
   * Returns whether the "All Months" option is selected in the filter.
   */
  get isAllMonthsSelected(): boolean {
    return this.filterSelectedMonth === AllMonthsOption.SelectOptionValue;
  }

  /**
   * Initializes the component by setting up subscriptions, event listeners, and loading initial data.
   */
  ngOnInit(): void {
    this.setupSubscriptions();
    this.setupEventListeners();
    void this.init();
  }

  /**
   * Sets up subscriptions for statistics and device refresh events.
   */
  private setupSubscriptions(): void {
    this.subscriptions.push(
      this.firestoreUtilsService.statisticsRefresh$.subscribe(async () => {
        // Only reload if not currently loading
        if (!this.isLoading) {
          await this.init();
        }
      }),
      this.firestoreService.programmerDeviceRefresh$.subscribe(() => {
        // Update isProgrammerDevice without triggering full reload
        const newValue = this.firestoreService.isProgrammerDevice;
        if (this.isProgrammerDevice !== newValue) {
          this.isProgrammerDevice = newValue;
        }
      })
    );
  }

  /**
   * Sets up event listeners for window resize and orientation change events.
   */
  private setupEventListeners(): void {
    window.addEventListener('resize', () => {
      this.isPortrait = this.utilsService.isPortrait;
    });

    window.addEventListener('orientationchange', () => {
      this.isPortrait = this.utilsService.isPortrait;
    });
  }

  /**
   * Initializes the component by loading user and contingent data, and calculating statistics.
   */
  async init() {
    this.isLoading = true;
    this.searchTerm = '';
    this.isPortrait = this.utilsService.isPortrait;
    this.isProgrammerDevice = this.firestoreService.isProgrammerDevice;
    await this.setFilterValues();

    try {
      this.currentUserUid = await this.localStorageService.loadFirestoreUid();

      // Read control flags
      this.contingentData = await this.firestoreService.readContingentData(
        this.filterSelectedMonth
      );
      this.isStopped = !!this.contingentData.StopTranslationForAllUsers;

      // Total contingent
      this.totalLimit =
        this.contingentData.maxFreeTranslateCharsPerMonth ??
        environment.app.maxFreeTranslateCharsPerMonth;
      this.totalBuffer =
        this.contingentData.maxFreeTranslateCharsBufferPerMonth ??
        environment.app.maxFreeTranslateCharsBufferPerMonth;
      this.totalCharCount = await this.firestoreService.getTotalCharCount(
        this.filterSelectedMonth
      );
      this.totalRemaining = Math.max(
        0,
        this.totalLimit - this.totalBuffer - this.totalCharCount
      );

      // User contingent
      this.userLimit =
        this.contingentData.maxFreeTranslateCharsPerMonthForUser ??
        environment.app.maxFreeTranslateCharsPerMonthForUser;

      // user statistics and info
      this.statisticsData =
        await this.firestoreUtilsService.getDisplayedUserStatistics(
          this.isProgrammerDevice
        );
      this.userStatisticsSummaryData =
        this.firestoreUtilsService.getUserStatisticsSummary(
          this.statisticsData?.displayedUserStatistics ?? []
        );

      // Calculate the sum of all users' translated characters
      this.allUsersCharCount =
        this.statisticsData?.displayedUserStatistics.reduce(
          (sum, userStat) => sum + userStat.translatedCharCount,
          0
        ) ?? 0;
    } catch (error) {
      console.error('GetStatisticsComponent: Error loading statistics', error);
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Handles changes to the search term input by updating the searchTerm property
   * and applying the user statistics filter.
   */
  onSearchTermChange(value: string | null | undefined): void {
    this.searchTerm = value ?? '';
    this.applyUserStatsFilter();
  }

  /**
   * Tracks user statistics rows by their unique user ID.
   * This helps Angular efficiently update the DOM when the list changes.
   */
  trackByUserId(index: number, userStat: DisplayedUserStatisticsRow): string {
    return userStat.userId;
  }

  /**
   * Sets the filteredUserStatsRows with the rows filtered by the current search term.
   *
   * Supported filter modes:
   * - Text search (default): matches `userName` or `displayedPlatform` (case-insensitive).
   * - Translated character count:
   *   - `>123` => rows with `translatedCharCount > 123`
   *   - `<10`  => rows with `translatedCharCount < 10`
   * - Target language count:
   *   - `>>5` => rows with `targetLanguages.length > 5`
   *   - `<<1` => rows with `targetLanguages.length < 1`
   *
   * Notes:
   * - Optional spaces after operators are supported (for example `> 123`, `>> 5`).
   * - If the search term is empty, all rows are returned unchanged.
   */
  private applyUserStatsFilter(): void {
    const rows = this.allUserStatsRows;
    const term = (this.searchTerm ?? '').trim();

    if (!term) {
      this.filteredUserStatsRows = rows;
      return;
    }

    // Target language count filters: >>5 or <<1
    const targetMatch = /^(>>|<<)\s*(\d+)$/.exec(term);
    if (targetMatch) {
      const operator = targetMatch[1];
      const value = Number(targetMatch[2]);

      this.filteredUserStatsRows = rows.filter((u) => {
        const count = u.targetLanguages?.length ?? 0;
        return operator === '>>' ? count > value : count < value;
      });
      return;
    }

    // Translated character count filters: >123 or <10
    const charMatch = /^([<>])\s*(\d+)$/.exec(term);
    if (charMatch) {
      const operator = charMatch[1];
      const value = Number(charMatch[2]);

      this.filteredUserStatsRows = rows.filter((u) =>
        operator === '>'
          ? u.translatedCharCount > value
          : u.translatedCharCount < value
      );
      return;
    }

    // Default text filter on userName, displayedPlatform, or displayedModel
    const lower = term.toLowerCase();
    this.filteredUserStatsRows = rows.filter(
      (u) =>
        u.userName.toLowerCase().includes(lower) ||
        (u.displayedPlatform ?? '').toLowerCase().includes(lower) ||
        (u.displayedModel ?? '').toLowerCase().includes(lower)
    );
  }

  /**
   * Returns the section header text for the given translation key, including the selected month.
   */
  getSectionHeader(translationKey: string): string {
    let selectedMonth: string;

    if (this.isAllMonthsSelected) {
      selectedMonth = this.translate.instant(AllMonthsOption.SelectOptionValue);
    } else {
      selectedMonth = this.translate.instant(
        this.selectedMonthForStatisticsSections
      );
    }

    return `${this.translate.instant(translationKey)}: ${selectedMonth}`;
  }

  /**
   * Sets the initial filter values for display mode and selected month from local storage.
   */
  private async setFilterValues(): Promise<void> {
    this.displayMode =
      await this.localStorageService.getStatisticsDisplayMode();
    this.selectedDisplayMode = this.displayMode;

    this.allFilterMonthValues =
      this.utilsService.getAllFirestoreSearchStringsForMonth();
    this.filterSelectedMonth =
      await this.localStorageService.getStatisticsSelectedMonth(
        AllMonthsOption.SelectOptionValue,
        this.isProgrammerDevice
      );
    this.selectedMonthForStatisticsSections = this.filterSelectedMonth;
  }

  /**
   * Handles the filter data action by updating the selected month and display mode,
   * storing them in local storage, and triggering a data reload.
   */
  async onFilterData(): Promise<void> {
    this.selectedMonthForStatisticsSections = this.filterSelectedMonth;
    this.displayMode = this.selectedDisplayMode;

    // Store selected month in local storage
    await this.localStorageService
      .saveStatisticsSelectedMonth(this.filterSelectedMonth)
      .catch((error) => {
        console.error('Error saving selected month to local storage:', error);
      });
    // Store display mode in local storage
    await this.localStorageService
      .saveStatisticsDisplayMode(this.displayMode)
      .catch((error) => {
        console.error('Error saving display mode to local storage:', error);
      });
    // Trigger data reload with current filters
    await this.init();
  }

  /**
   * Checks if the given user ID matches the current user's ID.
   */
  isCurrentUser(userId: string): boolean {
    return userId === this.currentUserUid;
  }

  /**
   * Opens a detailed view of the user's statistics.
   * @param lang The language to display the details in.
   * @param userStatistic The statistics of the user to display.
   */
  async showDetailInfos(
    lang: string,
    userStatistic: DisplayedUserStatistics
  ): Promise<void> {
    await this.utilsService.openUserDetail(lang, userStatistic, this.displayMode);
  }

  /**
   * Formats the given date and time according to the current display mode.
   * @param dateTime The date and time to format.
   * @returns The formatted date and time as a string.
   */
  getFormatDateTime(dateTime: Date | null): string {
    if (this.displayMode === DisplayMode.Programmer) {
      return this.utilsService.formatDateTimeISO(dateTime);
    }

    return this.utilsService.formatDateISO(dateTime);
  }

  /**
   * Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
