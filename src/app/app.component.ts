import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

import { BrandService } from './core/services/brand.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly titleService = inject(Title);
  private readonly brandService = inject(BrandService);

  constructor() {
    this.titleService.setTitle(this.brandService.brand().title);
  }
}
