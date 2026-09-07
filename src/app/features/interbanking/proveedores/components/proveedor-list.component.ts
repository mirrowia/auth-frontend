import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import { Proveedor } from '../models/proveedor.model';
import { ProveedorService } from '../services/proveedor.service';
import { ProveedorFiltrosComponent } from './proveedor-filtros.component';
import { ProveedorHeaderComponent } from './proveedor-header.component';
import { ProveedorMetricsComponent } from './proveedor-metrics.component';
import { ProveedorTablaComponent } from './proveedor-tabla.component';
import { AuthService } from '../../../../core/services/auth.service';
import { InterbankingService } from '../services/interbanking.service';


@Component({
  selector: 'app-proveedor-list',
  standalone: true,
  imports: [
    ProveedorHeaderComponent,
    ProveedorFiltrosComponent,
    ProveedorMetricsComponent,
    ProveedorTablaComponent
  ],
  templateUrl: './proveedor-list.component.html'
})
export class ProveedorListComponent implements OnInit {
  private proveedorService = inject(ProveedorService);
  private interbankingService = inject(InterbankingService);
  private authService = inject(AuthService);
  private location = inject(Location);

  // Verificación del rol
  isAdmin = computed(() => this.authService.hasRole('ADMIN'));

  // Estado
  proveedores = signal<Proveedor[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  ultimaActualizacion = signal<Date | null>(null);

  desde = signal<Date | null>(this.getDefaultDesde());
  hasta = signal<Date | null>(this.getDefaultHasta());
  seleccionados = signal<Set<string>>(new Set());

  ngOnInit() {
    this.cargarProveedores();
  }

  getProveedorKey(p: Proveedor): string {
    return `${p.nComp}|${p.monto}`;
  }

  proveedoresFiltrados = computed(() => {
    const d = this.desde();
    const h = this.hasta();
    const data = this.proveedores();

    if (!d && !h) return data;

    return data.filter(p => {
      const fecha = new Date(p.fecha);
      if (d && fecha < d) return false;
      if (h && fecha > h) return false;
      return true;
    });
  });

  todosSeleccionados = computed(() =>
    this.proveedoresFiltrados().length > 0 &&
    this.proveedoresFiltrados().every(p => this.seleccionados().has(this.getProveedorKey(p)))
  );

  total = computed(() =>
    this.proveedoresFiltrados().reduce((acc, p) => acc + p.monto, 0)
  );

  cargarProveedores() {
    this.loading.set(true);
    this.error.set(null);

    this.proveedorService.getProveedoresPendientes().subscribe({
      next: (data) => {
        this.proveedores.set(data);
        this.ultimaActualizacion.set(new Date());
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al conectar con el servidor');
        this.loading.set(false);
      }
    });
  }

  onDesdeChange(value: string) {
    this.desde.set(value ? new Date(value) : null);
  }

  onHastaChange(value: string) {
    this.hasta.set(value ? new Date(value) : null);
  }

  limpiarFiltroFechas() {
    this.desde.set(null);
    this.hasta.set(null);
  }

  toggleTodos() {
    const ids = new Set(this.seleccionados());
    if (this.todosSeleccionados()) {
      this.proveedoresFiltrados().forEach(p => ids.delete(this.getProveedorKey(p)));
    } else {
      this.proveedoresFiltrados().forEach(p => ids.add(this.getProveedorKey(p)));
    }
    this.seleccionados.set(ids);
  }

  toggleSeleccion(p: Proveedor) {
    const ids = new Set(this.seleccionados());
    const key = this.getProveedorKey(p);
    ids.has(key) ? ids.delete(key) : ids.add(key);
    this.seleccionados.set(ids);
  }

  enviarSeleccionados() {
    const aEnviar = this.proveedores().filter(p => this.seleccionados().has(this.getProveedorKey(p)));
    if (!aEnviar.length) return;

    this.interbankingService.exportarSeleccionados(aEnviar).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'interbanking.txt';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => alert('No se pudo generar el archivo .txt')
    });
  }

  goBack() {
    this.location.back();
  }

  private getDefaultDesde() {
    const d = new Date();
    d.setMonth(d.getMonth() - 2);
    return d;
  }

  private getDefaultHasta() {
    return new Date();
  }
}