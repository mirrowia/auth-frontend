import { Component, input, output } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Proveedor } from '../models/proveedor.model';

@Component({
  selector: 'app-proveedor-tabla',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './proveedor-tabla.component.html'
})
export class ProveedorTablaComponent {
  proveedores = input<Proveedor[]>([]);
  loading = input<boolean>(false);
  seleccionados = input<Set<string>>(new Set());
  todosSeleccionados = input<boolean>(false);

  toggleTodos = output<void>();
  toggleSeleccion = output<Proveedor>();

  getKey(p: Proveedor): string {
    return `${p.nComp}|${p.monto}`;
  }
}