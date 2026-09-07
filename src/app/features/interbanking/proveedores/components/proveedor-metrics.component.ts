import { Component, input } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-proveedor-metrics',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './proveedor-metrics.component.html'
})
export class ProveedorMetricsComponent {
  totalComprobantes = input<number>(0);
  montoTotal = input<number>(0);
  seleccionadosCount = input<number>(0);
  ultimaActualizacion = input<Date | null>(null);
}