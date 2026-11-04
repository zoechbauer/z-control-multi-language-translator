import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

import { UtilsService } from './utils.service';
import { ToastAnchor } from '../shared/enums';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  translate = inject(TranslateService);
  private readonly toastController = inject(ToastController);
  private readonly utilsService = inject(UtilsService);


  /**
   * Shows a toast with a translated message, typically used for disabled actions.
   * @param toastMsg The translation key or message to display
   * @param anchorId Optional anchor ID for positioning the toast
   */
  async showDisabledToast(toastMsg: string, anchorId?: ToastAnchor) {
    const translatedMsg = this.translate.instant(toastMsg);

    await this.showToastMessage(translatedMsg, anchorId).catch((error) => {
      console.error('Error presenting toast:', error);
    });
  }

  /**
   * Displays a toast message below the header using a translated message string.
   * @param translatedToastMessage The message to display (already translated).
   * @param anchorId Optional anchor ID, default is ToastAnchor.SETTINGS_PAGE.
   */
  showToast(translatedToastMessage: string, anchorId?: ToastAnchor): void {
    this.showToastMessage(translatedToastMessage, anchorId).catch((error) => {
      console.error('Error presenting toast:', error);
    });
  }

  /**
   * Creates and presents a toast message with the given options.
   * @param translatedToastMessage The message to display (already translated).
   * @param anchorId Optional anchor ID for positioning the toast.
   */
  async showToastMessage(
    translatedToastMessage: string,
    anchorId?: ToastAnchor
  ) {
    const toastOptions: any = {
      message: translatedToastMessage,
      duration: 3000,
      icon: 'information-circle',
      color: 'medium',
      position: this.getToastPosition(),
      buttons: [
        {
          icon: 'close-outline',
          role: 'cancel',
        },
      ],
    };

    const anchor = this.getToastAnchor(anchorId);
    if (anchor) {
      toastOptions.positionAnchor = anchor;
    }

    const toast = await this.toastController.create(toastOptions);
    await toast.present();
  }

  /**
   * Determines the position of the toast based on the device type.
   * @returns 'top' for mobile devices, 'bottom' for desktop devices.
   */
  private getToastPosition(): 'top' | 'bottom' {
    if (this.utilsService.isDesktop) {
      return 'bottom';
    }
    // On mobile devices, display toast at the top to prevent it from being obscured by the navigation bar or keyboard.
    return 'top';
  }

  /**
   * Determines the anchor element for the toast based on the device type and provided anchor ID.
   * If Anchor ID is not provided, the default anchor for mobile devices is SettingsPage.
   * @param anchorId Optional anchor ID for positioning the toast.
   * @returns The anchor element ID or undefined if no anchor should be set.
   */
  private getToastAnchor(anchorId?: ToastAnchor): string | undefined {
    if (this.utilsService.isDesktop) {
      return undefined; // Do not set anchor on desktop
    }
    // On mobile devices, display toast below the header prevent it from being obscured by the header bar.
    return anchorId || ToastAnchor.SettingsPage;
  }
}
