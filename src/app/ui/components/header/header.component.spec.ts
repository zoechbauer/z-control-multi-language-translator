import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Subject } from 'rxjs';

import { HeaderComponent } from './header.component';
import { UtilsService } from '@app/services/utils.service';
import { Tab } from '@app/shared/enums';
import { createTranslateServiceMock } from '@testing/translate-service.mock';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let utilsService: UtilsService;

  const modalControllerSpy = jasmine.createSpyObj('ModalController', [
    'create',
  ]);
  const logoClickedSub = new Subject<boolean>();
  const backButtonClickedSub = new Subject<void>();
  const showBackButtonSub = new BehaviorSubject<boolean>(false);
  const _isSmallScreen = false;
  const utilsServiceMock = {
    get isSmallScreen() {
      return _isSmallScreen;
    },
    isShowIonTabBar: true,
    navigateToTab: jasmine.createSpy('navigateToTab'),
    openHelpModal: jasmine
      .createSpy('openHelpModal')
      .and.returnValue(Promise.resolve()),
    navigateToTabWithParams: jasmine.createSpy('navigateToTabWithParams'),
    logoClickedSub,
    logoClicked$: logoClickedSub.asObservable(),
    backButtonClickedSub,
    backButtonClicked$: backButtonClickedSub.asObservable(),
    showBackButtonSub,
    showBackButton$: showBackButtonSub.asObservable(),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [],
      imports: [IonicModule.forRoot(), HeaderComponent],
      providers: [
        { provide: TranslateService, useValue: createTranslateServiceMock() },
        { provide: ModalController, useValue: modalControllerSpy },
        { provide: UtilsService, useValue: utilsServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    utilsService = TestBed.inject(UtilsService);
    fixture.detectChanges();
  }));

  describe('class logic', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should call utilsService.openHelpModal', async () => {
      await component.openHelpModal();
      expect(utilsService.openHelpModal).toHaveBeenCalled();
    });

    it('should call utilsService.navigateToTab with Tab.Translate and Tab.Settings', () => {
      component.goToTranslate();
      expect(utilsService.navigateToTab).toHaveBeenCalledWith(Tab.Translate);

      component.goToSettings();
      expect(utilsService.navigateToTab).toHaveBeenCalledWith(Tab.Settings);
    });

    it('should return correct values for onTranslateTab and onSettingsTab', () => {
      component.currentTab = Tab.Translate;

      expect(component.onTranslateTab).toBeTrue();
      expect(component.onSettingsTab).toBeFalse();
    });

    it('should navigate to Tab.Settings with params and emit logoClickedSub after 500ms', (done) => {
      spyOn(utilsService.logoClickedSub, 'next');
      component.goToSettingsAndOpenFeedback();
      expect(utilsService.navigateToTabWithParams).toHaveBeenCalledWith(
        Tab.Settings,
        { open: 'z-control' }
      );
      setTimeout(() => {
        expect(utilsService.logoClickedSub.next).toHaveBeenCalledWith(true);
        done();
      }, 510);
    });

    it('should return true for isLargeScreen if utilsService.isSmallScreen is false', () => {
      Object.defineProperty(utilsService, 'isSmallScreen', {
        get: () => false,
      });
      expect(component.isLargeScreen).toBeTrue();
    });

    it('should return false for isLargeScreen if utilsService.isSmallScreen is true', () => {
      Object.defineProperty(utilsService, 'isSmallScreen', { get: () => true });
      expect(component.isLargeScreen).toBeFalse();
    });

    it('should emit backButtonClicked$ when the back button is clicked', () => {
      const spy = spyOn(utilsService.backButtonClickedSub, 'next');
      component.goBack(new Event('click'));

      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should subscribe to showBackButton$ and update showBackButton accordingly', () => {
      component.showBackButton = false;
      showBackButtonSub.next(true);
      fixture.detectChanges();
      expect(component.showBackButton).toBeTrue();

      showBackButtonSub.next(false);
      fixture.detectChanges();
      expect(component.showBackButton).toBeFalse();
    });

    it('should unsubscribe from all subscriptions on destroy', () => {
      const subscription1 = jasmine.createSpyObj('Subscription', [
        'unsubscribe',
      ]);
      const subscription2 = jasmine.createSpyObj('Subscription', [
        'unsubscribe',
      ]);
      (component as any).subscriptions = [subscription1, subscription2];

      (component as any).ngOnDestroy();

      expect(subscription1.unsubscribe).toHaveBeenCalled();
      expect(subscription2.unsubscribe).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should show the back button in the header when showBackButton$ emits true', () => {
      component.currentTab = Tab.Settings;
      showBackButtonSub.next(true);
      fixture.detectChanges();

      const backButton = fixture.nativeElement.querySelector(
        '#go-back'
      ) as HTMLElement;
      expect(backButton).toBeTruthy();
    });

    it('should not show the back button in the header when showBackButton$ emits false', () => {
      component.currentTab = Tab.Settings;
      showBackButtonSub.next(false);
      fixture.detectChanges();

      const backButton = fixture.nativeElement.querySelector(
        '#go-back'
      ) as HTMLElement;
      expect(backButton).toBeNull();
    });
  });
});
