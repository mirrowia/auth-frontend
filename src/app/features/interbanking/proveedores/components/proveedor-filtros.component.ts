import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-proveedor-filtros',
  standalone: true,
  templateUrl: './proveedor-filtros.component.html'
})
export class ProveedorFiltrosComponent {
  desde = input<Date | null>(null);
  hasta = input<Date | null>(null);

  desdeChange = output<string>();
  hastaChange = output<string>();
  limpiar = output<void>();

  formatDate(date: Date | null): string {
    return date ? date.toISOString().split('T')[0] : '';
  }
}