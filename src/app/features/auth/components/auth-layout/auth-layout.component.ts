import { Component, Input, inject } from '@angular/core';
import { BrandService } from '../../../../core/services/brand.service';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {
  @Input() subtitle = '';

  protected readonly brand = inject(BrandService).brand;
}
