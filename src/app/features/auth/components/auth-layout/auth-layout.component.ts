import { Component, Input } from '@angular/core';
import { APP_CONFIG } from '../../../../core/config/app.config';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {
  @Input() subtitle = '';

  protected readonly config = APP_CONFIG;
}
