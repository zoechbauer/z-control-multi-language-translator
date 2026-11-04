import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RangeCustomEvent } from '@ionic/angular';
import {
  IonAccordion,
  IonItem,
  IonLabel,
  IonRange,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LocalStorageService } from '@app/services/local-storage.service';
import { TextToSpeechValues } from '@app/shared/app.interfaces';

@Component({
  selector: 'app-text-to-speech-accordion',
  templateUrl: './text-to-speech-accordion.component.html',
  standalone: true,
  imports: [
    IonIcon,
    IonButton,
    IonAccordion,
    IonItem,
    IonLabel,
    IonRange,
    TranslateModule,
    CommonModule,
    FormsModule,
  ],
})
export class TextToSpeechAccordionComponent {
  translate = inject(TranslateService);
  private readonly localStorageService = inject(LocalStorageService);

  @Input() lang!: string;
  @Input() isNative!: boolean;

  @Input() ngModel!: TextToSpeechValues;
  @Output() ngModelChange = new EventEmitter<TextToSpeechValues>();

  /**
   * Returns the label for the TTS rate slider.
   */
  getTtsRateLabel(): string {
    return this.ngModel?.rate
      ? `${this.translate.instant(
          'SETTINGS.TEXT_TO_SPEECH.LABEL.TTS_RATE'
        )} : ${this.ngModel.rate}`
      : this.translate.instant('SETTINGS.TEXT_TO_SPEECH.LABEL.TTS_RATE');
  }

  /**
   * Returns the label for the TTS pitch slider.
   */
  getTtsPitchLabel(): string {
    return this.ngModel?.pitch
      ? `${this.translate.instant(
          'SETTINGS.TEXT_TO_SPEECH.LABEL.TTS_PITCH'
        )} : ${this.ngModel.pitch}`
      : this.translate.instant('SETTINGS.TEXT_TO_SPEECH.LABEL.TTS_PITCH');
  }

  /**
   * Handles changes to the TTS rate slider.
   */
  onChangeTtsRate(event: RangeCustomEvent) {
    this.ngModel = { ...this.ngModel, rate: event.detail.value as number };
    this.ngModelChange.emit(this.ngModel);
  }

  /**
   * Handles changes to the TTS pitch slider.
   */
  onChangeTtsPitch(event: RangeCustomEvent) {
    this.ngModel = { ...this.ngModel, pitch: event.detail.value as number };
    this.ngModelChange.emit(this.ngModel);
  }

  /**
   * Resets the TTS settings to their default values.
   */
  resetTtsSettings() {
    const defaultValues =
      this.localStorageService.getDefaultTextToSpeechValues();
    this.ngModel = {
      ...this.ngModel,
      rate: defaultValues.rate,
      pitch: defaultValues.pitch,
    };
    this.ngModelChange.emit(this.ngModel);
  }
}
