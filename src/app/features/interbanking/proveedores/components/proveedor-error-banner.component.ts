import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-proveedor-error-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './proveedor-error-banner.component.html' 
})
export class ProveedorErrorBannerComponent {
  errors = input<string[]>([]);
  cerrar = output<void>();
}