import { Component, Input, OnInit, inject } from '@angular/core';
import { GoogleLanguage } from '@app/services/translation-google-translate.service';
import {
  IonItem,
  IonCheckbox,
  IonSearchbar,
  IonLabel,
  IonHeader,
  IonToolbar,
  IonContent,
  IonList,
  IonButton,
  IonTitle,
  IonButtons,
  IonIcon,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { ModalController } from '@ionic/angular';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AppConstants } from '@app/shared/app.constants';

@Component({
  selector: 'app-language-multi-select',
  templateUrl: './language-multi-select.component.html',
  styleUrls: ['./language-multi-select.component.scss'],
  imports: [
    IonIcon,
    IonItem,
    IonCheckbox,
    IonSearchbar,
    IonLabel,
    IonHeader,
    IonToolbar,
    IonContent,
    IonList,
    IonButton,
    IonTitle,
    IonButtons,
    CommonModule,
    TranslateModule,
  ],
})
export class LanguageMultiSelectComponent implements OnInit {
  private readonly modalController = inject(ModalController);
  private readonly translate = inject(TranslateService);

  @Input() baseLang!: string;
  @Input() allLanguages: GoogleLanguage[] = [];
  @Input() selectedCodes: string[] = [];

  searchTerm = '';
  filteredLanguages: GoogleLanguage[] = [];
  selection = new Set<string>();

  /**
   * Initializes the component by setting the filtered languages and selection.
   */
  ngOnInit() {
    this.filteredLanguages = [...this.allLanguages];
    this.selectedCodes.forEach((c) => this.selection.add(c));
  }

  /**
   * Returns the maximum number of target languages allowed.
   */
  get maxTargetLanguages(): number {
    return AppConstants.maxTargetLanguages;
  }

  /**
   * Returns the count of selected target languages.
   */
  get selectedLanguagesCount(): number {
    return this.selection.size;
  }

  /**
   * Returns a string representation of the selected languages in the format 
   * "baseLang -> selectedLanguages, e.g., 'de -> en, fr, nl'".
   */
  get selectedLanguages(): string {
    const selected = Array.from(this.selection)
      .sort((a, b) => a.localeCompare(b))
      .toString();
    return this.baseLang + ' -> ' + selected;
  }

  /**
   * Returns the tooltip text for the checkbox of the given language.
   * @param language The language code.
   * @returns The tooltip text.
   */
  getCheckboxTooltip(language: string): string {
    return this.isChecked(language)
      ? this.translate.instant(
          'SETTINGS.TARGET_LANGUAGES.MODAL.SEARCH.TOOLTIPS.DESELECT_TARGET_LANG'
        )
      : this.translate.instant(
          'SETTINGS.TARGET_LANGUAGES.MODAL.SEARCH.TOOLTIPS.SELECT_TARGET_LANG'
        );
  }

  /**
   * Filters the list of languages based on the search term.
   * @param ev The search event containing the search term.
   */
  filter(ev: any) {
    const term = (ev.target.value || '').toLowerCase();
    this.searchTerm = term;
    this.filteredLanguages = this.allLanguages.filter((l) =>
      l.name.toLowerCase().includes(term)
    );
  }

  /**
   * Clears the search input and resets the filtered languages to all languages.
   * @param searchbar The searchbar element to clear.
   */
  clearSearch(searchbar: any) {
    searchbar.value = '';
    this.searchTerm = '';
    this.filteredLanguages = [...this.allLanguages];
  }

  /**
   * Filters the list of languages to show only the selected ones.
   */
  filterSelectedLanguages() {
    this.filteredLanguages = this.allLanguages.filter((l) =>
      this.selection.has(l.language)
    );
  }

  /**
   * adds or removes the given language from the selection.
   * @param lang The language to toggle.
   */
  toggle(lang: GoogleLanguage) {
    if (this.selection.has(lang.language)) {
      this.selection.delete(lang.language);
      return;
    }
    if (this.selection.size < this.maxTargetLanguages) {
      this.selection.add(lang.language);
    }
  }

  /**
   * Checks if the given language is selected.
   * @param language The language code to check.
   * @returns True if the language is selected, false otherwise.
   */
  isChecked(language: string): boolean {
    return this.selection.has(language);
  }

  /**
   * Closes the modal and returns the selected languages.
   */
  async closeModal() {
    await this.modalController.dismiss(Array.from(this.selection));
  }
}
