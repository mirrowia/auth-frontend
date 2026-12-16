import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

import { APP_CONFIG } from './core/config/app.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet
  ],
  templateUrl: './app.component.html'
})
export class AppComponent {

  private titleService = inject(Title);

  constructor() {
    this.titleService.setTitle(APP_CONFIG.title);
  }
}