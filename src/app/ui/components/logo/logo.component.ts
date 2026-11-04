import { NgIf } from '@angular/common';
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';

import { LogoType } from '@app/shared/enums';

@Component({
  selector: 'app-logo',
  templateUrl: './logo.component.html',
  styleUrls: ['./logo.component.scss'],
  standalone: true,
  imports: [NgIf],
})
export class LogoComponent implements OnInit, OnChanges {
  @Input() type?: LogoType;
  leftLogoText: string = '';
  rightLogoText: string = '';
  LogoType = LogoType;

  /**
   * sets up the resize event listener for updating the logo text on window resize.
   */
  constructor() {
    window.addEventListener('resize', () => {
      this.setLogoText();
    });
  }

  /**
   * Initializes the logo text when the component is initialized.
   */
  ngOnInit(): void {
    this.setLogoText();
  }

  /**
   * Updates the logo text when type property changes.
   * @param changes The changes object containing the changed properties.
   */
  ngOnChanges(changes: SimpleChanges) {
    if (changes['type']) {
      this.setLogoText();
    }
  }

  /**
   * Updates the logo text based on the current type and orientation.
   */
  private setLogoText(): void {
    this.leftLogoText = '';
    this.rightLogoText = '';

    if (this.type === LogoType.Copyright) {
      this.leftLogoText = '© 2026';
      this.rightLogoText = 'z-control';
    } else {
      // show company only on landscape mode
      this.rightLogoText = this.isPortrait ? '' : 'z-control';
    }
  }

  /**
   * Determines if the current orientation is portrait.
   * @returns True if the orientation is portrait, false otherwise.
   */
  private get isPortrait(): boolean {
    return window.matchMedia('(orientation: portrait)').matches;
  }
}
