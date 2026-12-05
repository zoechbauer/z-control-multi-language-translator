import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import {
  IonAccordion,
  IonItem,
  IonLabel,
  IonIcon,
  IonButton,
} from '@ionic/angular/standalone';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-log-accordion',
  templateUrl: './change-log-accordion.component.html',
  standalone: true,
  imports: [
    IonAccordion,
    IonItem,
    IonLabel,
    IonIcon,
    IonButton,
    TranslateModule,
    CommonModule,
  ],
})
export class ChangeLogAccordionComponent {
  translate = inject(TranslateService);

  @Input() versionInfo!: string;
  @Input() lang!: string;
  @Output() ionChange = new EventEmitter<void>();

  /**
   * Emits the ionChange event to notify parent components that the changelog accordion has been opened.
   */
  openChangelog() {
    this.ionChange.emit();
  }

  /**
   * Gets the name of the app.
   */
  get appName(): string {
    return environment.app.name;
  }
}
