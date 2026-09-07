import { Component, inject, input, output } from '@angular/core';
import { ConfigService } from '../../../../core/services/config.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-proveedor-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './proveedor-header.component.html'
})
export class ProveedorHeaderComponent {
  private configService = inject(ConfigService);
  private authService = inject(AuthService);
  
  loading = input<boolean>(false);
  seleccionadosCount = input<number>(0);
  isAdmin = input<boolean>(false);

  goBack = output<void>();
  cargar = output<void>();
  exportar = output<void>();
  logout = output<void>();

  volver(): void {
    window.location.href = this.configService.webUrl;
  }

  onLogout(): void {
    this.authService.logout();
  }
}