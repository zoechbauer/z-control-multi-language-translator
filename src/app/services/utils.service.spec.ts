import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { ModalController } from '@ionic/angular';

import { UtilsService } from './utils.service';
import { DisplayMode, Tab } from '../shared/enums';
import { environment } from '@env/environment';
import { HelpModalComponent } from '../ui/components/get-help/get-help.component';
import { MarkdownViewerComponent } from '../ui/components/markdown-viewer/markdown-viewer.component';
import { UserDetailComponent } from '../ui/components/user-detail/user-detail.component';
import { DisplayedUserStatistics } from '../shared/firebase-firestore.interfaces';
import { createTranslateServiceMock } from '../testing/translate-service.mock';
import { TranslateService } from '@ngx-translate/core';
import { WindowMockUtil } from '../testing/window-mock.util';

describe('UtilsService', () => {
  let service: UtilsService;
  let modalControllerSpy: jasmine.SpyObj<ModalController>;
  let routerSpy: jasmine.SpyObj<Router>;

  const originalShowTabsBar = environment.app.showTabsBar;
  const originalVisualViewportDescriptor = Object.getOwnPropertyDescriptor(
    window,
    'visualViewport'
  );

  beforeEach(() => {
    modalControllerSpy = jasmine.createSpyObj('ModalController', ['create']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        UtilsService,
        {
          provide: TranslateService,
          useValue: createTranslateServiceMock(),
        },
        { provide: ModalController, useValue: modalControllerSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(UtilsService);
  });

  afterEach(() => {
    environment.app.showTabsBar = originalShowTabsBar;
    document.querySelectorAll('ion-tab-bar').forEach((el) => el.remove());
    service['keyboardVisible'] = false;
    WindowMockUtil.restore();
    if (originalVisualViewportDescriptor) {
      Object.defineProperty(
        window,
        'visualViewport',
        originalVisualViewportDescriptor
      );
    } else {
      Reflect.deleteProperty(window, 'visualViewport');
    }
  });

  const createModalMock = (component: unknown): HTMLIonModalElement => {
    const modal = document.createElement(
      'div'
    ) as unknown as HTMLIonModalElement;
    Object.defineProperty(modal, 'component', {
      value: component,
      configurable: true,
      writable: true,
    });
    (modal as any).present = jasmine
      .createSpy('present')
      .and.resolveTo(undefined);
    return modal;
  };

  describe('Navigation methods', () => {
    it('should navigate to tab', () => {
      service.navigateToTab(Tab.Translate);
      expect(routerSpy.navigate).toHaveBeenCalledWith([
        '/tabs/tab-translation',
      ]);
    });

    it('should navigate to tab with query params', () => {
      service.navigateToTabWithParams(Tab.Settings, { section: 'faq' });
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/tabs/tab-settings'], {
        queryParams: { section: 'faq' },
      });
    });
  });

  describe('Platform/device detection', () => {
    describe('isPortrait getter', () => {
      let originalScreenDescriptor: PropertyDescriptor | undefined;

      beforeEach(() => {
        originalScreenDescriptor = Object.getOwnPropertyDescriptor(
          window,
          'screen'
        );
      });

      afterEach(() => {
        if (originalScreenDescriptor) {
          Object.defineProperty(window, 'screen', originalScreenDescriptor);
        }
      });

      it('should detect portrait orientation', () => {
        const mockMatchMedia = WindowMockUtil.setupMatchMediaSpy(true);

        const isPortrait = service.isPortrait;

        expect(mockMatchMedia).toHaveBeenCalledWith('(orientation: portrait)');
        expect(isPortrait).toBe(true);
      });

      it('should detect landscape orientation', () => {
        const mockMatchMedia = WindowMockUtil.setupMatchMediaSpy(false);

        const isPortrait = service.isPortrait;

        expect(mockMatchMedia).toHaveBeenCalledWith('(orientation: portrait)');
        expect(isPortrait).toBe(false);
      });

      it('should keep the last portrait result while the keyboard is open', () => {
        WindowMockUtil.mockInnerHeight(800);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 800 },
        });
        WindowMockUtil.setupMatchMediaSpy(true);
        expect(service.isPortrait).toBe(true);

        WindowMockUtil.setupMatchMediaSpy(false);
        service['keyboardVisible'] = true;

        expect(service.isPortrait).toBe(true);
      });

      it('should update portrait result after the keyboard closes', () => {
        WindowMockUtil.mockInnerHeight(800);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 800 },
        });
        WindowMockUtil.setupMatchMediaSpy(true);
        expect(service.isPortrait).toBe(true);

        service['keyboardVisible'] = true;
        WindowMockUtil.setupMatchMediaSpy(false);
        expect(service.isPortrait).toBe(true);

        service['keyboardVisible'] = false;
        expect(service.isPortrait).toBe(false);
      });

      it('should keep native portrait orientation stable when keyboard shrinks the viewport', () => {
        spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
        Object.defineProperty(window, 'screen', {
          configurable: true,
          value: {
            width: 720,
            height: 616,
            orientation: { angle: 0 },
          },
        });
        WindowMockUtil.setupMatchMediaSpy(false);

        expect(service.isPortrait).toBe(true);

        service['keyboardVisible'] = true;
        WindowMockUtil.mockInnerHeight(307);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 307 },
        });

        expect(service.isPortrait).toBe(true);
      });

      it('should keep native portrait orientation stable with globalThis.screen values', () => {
        spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
        Object.defineProperty(globalThis, 'screen', {
          configurable: true,
          value: {
            width: 720,
            height: 816,
            orientation: { angle: undefined },
          },
        });
        WindowMockUtil.setupMatchMediaSpy(false);

        expect(service.isPortrait).toBe(true);

        service['keyboardVisible'] = true;
        WindowMockUtil.mockInnerHeight(307);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 307 },
        });

        expect(service.isPortrait).toBe(true);
      });

      it(
        'should use matchMedia as fallback to determine portrait orientation on native ' +
          'if screen orientation is unavailable',
        () => {
          spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
          Object.defineProperty(globalThis, 'screen', {
            configurable: true,
            value: {
              width: undefined,
              height: undefined,
              orientation: { angle: undefined },
            },
          });
          const mockMatchMedia = WindowMockUtil.setupMatchMediaSpy(true);

          expect(service.isPortrait).toBe(true);
          expect(mockMatchMedia).toHaveBeenCalledWith(
            '(orientation: portrait)'
          );
        }
      );
    });

    describe('isDarkMode getter', () => {
      it('should detect dark mode', () => {
        const mockMatchMedia = WindowMockUtil.setupMatchMediaSpy(true);

        const isDarkMode = service.isDarkMode;

        expect(mockMatchMedia).toHaveBeenCalledWith(
          '(prefers-color-scheme: dark)'
        );
        expect(isDarkMode).toBe(true);
      });

      it('should detect light mode', () => {
        const mockMatchMedia = WindowMockUtil.setupMatchMediaSpy(false);

        const isDarkMode = service.isDarkMode;

        expect(mockMatchMedia).toHaveBeenCalledWith(
          '(prefers-color-scheme: dark)'
        );
        expect(isDarkMode).toBe(false);
      });
    });

    describe('isSmallScreen getter', () => {
      it('should detect small screen', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerWidth(768);
        // Act
        const isSmallScreen = service.isSmallScreen;
        // Assert
        expect(isSmallScreen).toBe(true);
        expect(service.isPortrait).toBe(true);
      });

      it('should detect large screen', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerWidth(1024);
        // Act
        const isSmallScreen = service.isSmallScreen;
        // Assert
        expect(isSmallScreen).toBe(false);
        expect(service.isPortrait).toBe(true);
      });
    });

    describe('isSmallDevice getter', () => {
      let originalVisualViewportDescriptor: PropertyDescriptor | undefined;
      let originalScreenDescriptor: PropertyDescriptor | undefined;

      beforeEach(() => {
        originalVisualViewportDescriptor = Object.getOwnPropertyDescriptor(
          window,
          'visualViewport'
        );
        originalScreenDescriptor = Object.getOwnPropertyDescriptor(
          window,
          'screen'
        );
      });

      afterEach(() => {
        if (originalVisualViewportDescriptor) {
          Object.defineProperty(
            window,
            'visualViewport',
            originalVisualViewportDescriptor
          );
        } else {
          Reflect.deleteProperty(window, 'visualViewport');
        }
        if (originalScreenDescriptor) {
          Object.defineProperty(window, 'screen', originalScreenDescriptor);
        }
      });

      it('should detect small device', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerHeight(640);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 640 },
        });
        // Act
        const isSmallDevice = service.isSmallDevice;
        // Assert
        expect(isSmallDevice).withContext('isSmallDevice').toBe(true);
        expect(service.isPortrait).withContext('isPortrait').toBe(true);
      });

      it('should detect large device', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerHeight(650);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 650 },
        });
        // Act
        const isSmallDevice = service.isSmallDevice;
        // Assert
        expect(isSmallDevice).withContext('isSmallDevice').toBe(false);
        expect(service.isPortrait).withContext('isPortrait').toBe(true);
      });

      it('should keep the device-size result when the keyboard shrinks the visual viewport', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerHeight(853);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 853 },
        });

        expect(service.isSmallDevice)
          .withContext('isSmallDevice with height 853')
          .toBe(false);

        // Act: the keyboard reduces only the visual viewport
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 482 },
        });

        // Assert
        expect(service.isSmallDevice)
          .withContext('isSmallDevice with visual viewport reduced')
          .toBe(false);
      });

      it('should cache a small device result while the keyboard is open', () => {
        // Arrange
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        WindowMockUtil.mockInnerHeight(640);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 640 },
        });

        expect(service.isSmallDevice)
          .withContext('isSmallDevice with height 640')
          .toBe(true);

        // Act: the keyboard reduces only the visual viewport
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 482 },
        });

        // Assert
        expect(service.isSmallDevice)
          .withContext('isSmallDevice with visual viewport reduced')
          .toBe(true);
      });

      it('should initialize device viewport height correctly if it is not already set and keyboard is opened', () => {
        // Arrange
        service['deviceViewportHeight'] = 0;
        service['keyboardVisible'] = true;

        WindowMockUtil.mockInnerHeight(700);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 700 },
        });

        // Act
        const isSmallDevice = service.isSmallDevice;

        // Assert
        expect(isSmallDevice)
          .withContext('isSmallDevice with height 700')
          .toBe(false);
      });

      it('should keep native small-device classification when keyboard shrinks the viewport', () => {
        spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
        spyOnProperty(service, 'isPortrait').and.returnValue(true);
        Object.defineProperty(window, 'screen', {
          configurable: true,
          value: {
            width: 720,
            height: 616,
            orientation: { angle: 0 },
          },
        });
        WindowMockUtil.mockInnerHeight(616);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 616 },
        });

        expect(service.isSmallDevice).toBe(true);

        service['keyboardVisible'] = true;
        WindowMockUtil.mockInnerHeight(307);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 307 },
        });

        expect(service.isSmallDevice).toBe(true);
      });
    });

    describe('isKeyboardVisible getter', () => {
      it('should return true when keyboard is visible', () => {
        service['keyboardVisible'] = true;
        expect(service.isKeyboardVisible).toBe(true);
      });
      
      it('should return false when keyboard is not visible', () => {
        WindowMockUtil.mockInnerHeight(800);
        Object.defineProperty(window, 'visualViewport', {
          configurable: true,
          value: { height: 800 },
        });
        service['keyboardVisible'] = false;
        expect(service.isKeyboardVisible).toBe(false);
      });
    });

    describe('isNative & isDesktop getters', () => {
      it('should detect native platform', () => {
        spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
        expect(service.isNative).toBe(true);
        expect(service.isDesktop).toBe(false);
      });

      it('should detect desktop platform', () => {
        spyOn(Capacitor, 'isNativePlatform').and.returnValue(false);
        expect(service.isDesktop).toBe(true);
        expect(service.isNative).toBe(false);
      });
    });
  });

  describe('Tab bar visibility and manipulation', () => {
    it('should return false for isShowIonTabBar when tabs are disabled in environment', () => {
      environment.app.showTabsBar = false;
      expect(service.isShowIonTabBar).toBeFalse();
    });

    it('should return true for isShowIonTabBar when tabs are enabled and small screen', () => {
      environment.app.showTabsBar = true;
      spyOnProperty(service, 'isSmallScreen', 'get').and.returnValue(true);
      expect(service.isShowIonTabBar).toBeTrue();
    });

    it('should show tab bar when enabled', () => {
      const tabBar = document.createElement('ion-tab-bar');
      tabBar.classList.add('hide-ion-tab-bar');
      document.body.appendChild(tabBar);
      spyOnProperty(service, 'isShowIonTabBar', 'get').and.returnValue(true);
      service.showOrHideIonTabBar();
      expect(tabBar.classList.contains('hide-ion-tab-bar')).toBeFalse();
    });

    it('should hide tab bar when disabled', () => {
      const tabBar = document.createElement('ion-tab-bar');
      document.body.appendChild(tabBar);
      spyOnProperty(service, 'isShowIonTabBar', 'get').and.returnValue(false);
      service.showOrHideIonTabBar();
      expect(tabBar.classList.contains('hide-ion-tab-bar')).toBeTrue();
    });
  });

  describe('Modal handling', () => {
    it('should open help modal and present it', async () => {
      const modal = createModalMock(HelpModalComponent);
      modalControllerSpy.create.and.resolveTo(modal);
      const classSpy = spyOn(
        service,
        'setModalLandscapeClasses'
      ).and.callThrough();
      await service.openHelpModal();
      expect(modalControllerSpy.create).toHaveBeenCalledWith({
        component: HelpModalComponent,
      });
      expect(classSpy).toHaveBeenCalledWith(modal);
      expect((modal as any).present).toHaveBeenCalled();
    });

    it('should react to orientation change when a modal is open', async () => {
      const modal = createModalMock(HelpModalComponent);
      modalControllerSpy.create.and.resolveTo(modal);
      const classSpy = spyOn(
        service,
        'setModalLandscapeClasses'
      ).and.callThrough();
      await service.openHelpModal();
      globalThis.dispatchEvent(new Event('orientationchange'));
      expect(classSpy).toHaveBeenCalledTimes(2);
    });

    it('should open changelog modal and pass markdown path', async () => {
      const modal = createModalMock(MarkdownViewerComponent);
      modalControllerSpy.create.and.resolveTo(modal);
      await service.openChangelog();
      expect(modalControllerSpy.create).toHaveBeenCalledWith({
        component: MarkdownViewerComponent,
        componentProps: {
          fullChangeLogPath: 'assets/logs/CHANGELOG.md',
        },
      });
      expect((modal as any).present).toHaveBeenCalled();
    });

    it('should open user detail modal and pass component props', async () => {
      const modal = createModalMock(UserDetailComponent);
      modalControllerSpy.create.and.resolveTo(modal);
      const userStatistic = {} as DisplayedUserStatistics;
      await service.openUserDetail('en', userStatistic, DisplayMode.User);
      expect(modalControllerSpy.create).toHaveBeenCalledWith({
        component: UserDetailComponent,
        componentProps: {
          lang: 'en',
          userStatistic,
          displayMode: DisplayMode.User,
        },
      });
      expect((modal as any).present).toHaveBeenCalled();
    });

    it('should apply change-log, desktop and landscape classes for markdown modal', fakeAsync(() => {
      const modal = createModalMock(MarkdownViewerComponent);
      modal.classList.add('manual-instructions-modal', 'desktop', 'landscape');
      spyOnProperty(service, 'isDesktop', 'get').and.returnValue(true);
      spyOnProperty(service, 'isPortrait', 'get').and.returnValue(false);
      service.setModalLandscapeClasses(modal);
      tick(11);
      expect(modal.classList.contains('manual-instructions-modal')).toBeFalse();
      expect(modal.classList.contains('change-log-modal')).toBeTrue();
      expect(modal.classList.contains('desktop')).toBeTrue();
      expect(modal.classList.contains('landscape')).toBeTrue();
    }));

    it('should log error for unknown modal component', fakeAsync(() => {
      const modal = createModalMock({});
      const consoleErrorSpy = spyOn(console, 'error');
      service.setModalLandscapeClasses(modal);
      tick(11);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Unknown modal component for setting landscape class'
      );
    }));
  });

  describe('Scrolling utilities', () => {
    it('should scroll to element and prevent default on scrollTo', () => {
      const scrollIntoView = jasmine.createSpy('scrollIntoView');
      const event = {
        preventDefault: jasmine.createSpy('preventDefault'),
      } as unknown as Event;
      spyOn(document, 'getElementById').and.returnValue({
        scrollIntoView,
      } as unknown as HTMLElement);
      service.scrollTo('target', event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    });

    it('should warn when target element does not exist in scrollTo', () => {
      const event = {
        preventDefault: jasmine.createSpy('preventDefault'),
      } as unknown as Event;
      spyOn(document, 'getElementById').and.returnValue(null);
      const warnSpy = spyOn(console, 'warn');
      service.scrollTo('missing-id', event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(warnSpy).toHaveBeenCalledWith(
        "Element with id 'missing-id' not found"
      );
    });

    it('should scroll to element start in scrollToElement', () => {
      const scrollIntoView = jasmine.createSpy('scrollIntoView');
      spyOn(document, 'getElementById').and.returnValue({
        scrollIntoView,
      } as unknown as HTMLElement);
      service.scrollToElement('target');
      expect(scrollIntoView).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'start',
      });
    });

    it('should calculate offset and call scrollTo in scrollToElementUsingTabBar', () => {
      const scrollTo = jasmine.createSpy('scrollTo');
      spyOnProperty(globalThis, 'pageYOffset', 'get').and.returnValue(200);
      spyOn(document, 'getElementById').and.returnValue({
        getBoundingClientRect: () => ({ top: 100 }),
        scrollTo,
      } as unknown as HTMLElement);
      service.scrollToElementUsingTabBar('target');
      expect(scrollTo).toHaveBeenCalledWith({
        top: 196,
        behavior: 'smooth',
      });
    });
  });

  describe('Date formatting', () => {
    it('should format date to ISO date string', () => {
      const result = service.formatDateISO(new Date(2024, 0, 5));
      expect(result).toBe('2024-01-05');
    });

    it('should return empty string and log error if date is invalid in formatDateISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateISO(new Date('invalid date'));

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        jasmine.any(Date)
      );
    });

    it('should return empty string and log error if date is incomplete in formatDateISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateISO('2024-01' as unknown as Date);

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        '2024-01'
      );
    });

    it('should return empty string but do not log error if date is null in formatDateISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateISO(null as unknown as Date);

      expect(result).toBe('');
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('DateTime formatting', () => {
    it('should format date to ISO date time string', () => {
      const result = service.formatDateTimeISO(new Date(2024, 0, 5, 9, 7));
      expect(result).toBe('2024-01-05 09:07');
    });

    it('should return empty string and log error if date is invalid in formatDateTimeISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeISO(new Date('invalid date'));

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        jasmine.any(Date)
      );
    });

    it('should return empty string and log error if date is incomplete in formatDateTimeISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeISO('2024-01' as unknown as Date);

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        '2024-01'
      );
    });

    it('should return empty string but do not log error if date is null in formatDateTimeISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeISO(null as unknown as Date);

      expect(result).toBe('');
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('DateTime formatting for Firestore Search string', () => {
    it('should format date to YYYY-MM string', () => {
      const result = service.formatDateTimeFirestoreSearchString(
        new Date(2024, 0, 5, 9, 7)
      );
      expect(result).toBe('2024-01');
    });

    it('should return empty string and log error if date is invalid', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeFirestoreSearchString(
        new Date('invalid date')
      );

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        jasmine.any(Date)
      );
    });

    it('should return empty string and log error if date is incomplete in formatDateTimeISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeFirestoreSearchString(
        '2024-01' as unknown as Date
      );

      expect(result).toBe('');
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Invalid date provided for formatting:',
        '2024-01'
      );
    });

    it('should return empty string but do not log error if date is null in formatDateTimeISO', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      const result = service.formatDateTimeFirestoreSearchString(
        null as unknown as Date
      );

      expect(result).toBe('');
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('getAllFirestoreSearchStringsForMonth', () => {
    beforeEach(() => {
      jasmine.clock().install();
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should return array of month strings for current month is 2026-04', () => {
      jasmine.clock().mockDate(new Date(2026, 3, 15));

      const result: string[] = service.getAllFirestoreSearchStringsForMonth();
      expect(result).toHaveSize(4);
      expect(result[0]).toBe('2026-02');
      expect(result[1]).toBe('2026-03');
      expect(result[2]).toBe('2026-04');
      expect(result[3]).toBe(
        'SETTINGS.STATISTICS.FILTER.LABEL.FILTER_MONTH_DATA_ALL'
      );
    });

    it('should return array of month strings for current month is 2027-02', () => {
      jasmine.clock().mockDate(new Date(2027, 1, 15));

      const result: string[] = service.getAllFirestoreSearchStringsForMonth();
      expect(result).toHaveSize(14);
      expect(result[0]).toBe('2026-02');
      expect(result[12]).toBe('2027-02');
      expect(result[13]).toBe(
        'SETTINGS.STATISTICS.FILTER.LABEL.FILTER_MONTH_DATA_ALL'
      );
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
    });
  });

  describe('getCurrentMonth', () => {
    it('should return the current month in YYYY-MM format', () => {
      jasmine.clock().mockDate(new Date(2026, 2, 16));
      const result = service.getCurrentMonth();
      expect(result).toBe('2026-03');
    });
  });
});
