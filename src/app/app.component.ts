import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

import { BrandService } from './core/services/brand.service';
import { APP_VERSION } from './core/app-version';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly titleService = inject(Title);
  private readonly brandService = inject(BrandService);

  readonly version = APP_VERSION;

  constructor() {
    this.titleService.setTitle(this.brandService.brand().title);
  }
}
