import { Component, Input, inject } from '@angular/core';
import {
  IonAccordion,
  IonItem,
  IonLabel,
  IonIcon,
} from '@ionic/angular/standalone';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

import { LogoType } from '@app/shared/enums';
import { LogoComponent } from '../logo/logo.component';
import { environment } from '@env/environment';

@Component({
  selector: 'app-feedback-accordion',
  templateUrl: './feedback-accordion.component.html',
  standalone: true,
  imports: [
    IonAccordion,
    IonItem,
    IonLabel,
    IonIcon,
    TranslateModule,
    LogoComponent,
    CommonModule,
  ],
})
export class FeedbackAccordionComponent {
  translate = inject(TranslateService);

  @Input() lang!: string;
  LogoType = LogoType;

  /**
   * Gets the app name from the environment configuration.
   */
  get appName(): string {
    return environment.app.name;
  }

  /**
   * Constructs the mailto link for providing feedback for the selected app.
   * @returns The mailto link
   */
  get mailtoLink() {
    return `mailto:zcontrol.app.qr@gmail.com?subject=${this.appName}%20Feedback`;
  }
}
