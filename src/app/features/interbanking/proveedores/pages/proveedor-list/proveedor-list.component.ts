import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';

// Servicios y Modelos
import { Proveedor } from '../../models/proveedor.model';
import { AuthService } from '../../../../../core/services/auth.service';

// Subcomponentes
import { ProveedorHeaderComponent } from '../../components/proveedor-header.component';
import { ProveedorMetricsComponent } from '../../components/proveedor-metrics.component';
import { ProveedorFiltrosComponent } from '../../components/proveedor-filtros.component';
import { ProveedorTablaComponent } from '../../components/proveedor-tabla.component';
import { ProveedorService } from '../../services/proveedor.service';
import { InterbankingService } from '../../services/interbanking.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ProveedorErrorBannerComponent } from "../../components/proveedor-error-banner.component";

@Component({
  selector: 'app-proveedor-list',
  standalone: true,
  imports: [
    CommonModule,
    ProveedorHeaderComponent,
    ProveedorMetricsComponent,
    ProveedorFiltrosComponent,
    ProveedorTablaComponent,
    ProveedorErrorBannerComponent
],
  templateUrl: './proveedor-list.component.html'
})
export class ProveedorListComponent implements OnInit {
  private interbankingService = inject(InterbankingService);
  private proveedorService = inject(ProveedorService);
  private authService = inject(AuthService);
  private location = inject(Location);

  // Rol de usuario para el Header
  isAdmin = computed(() => this.authService.hasRole('ADMIN'));

  // Estado principal
  proveedores = signal<Proveedor[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  validationErrors = signal<string[]>([]);
  ultimaActualizacion = signal<Date | null>(null);

  // Filtros de fecha
  desde = signal<Date | null>(this.getDefaultDesde());
  hasta = signal<Date | null>(this.getDefaultHasta());

  // Selección de filas (clave: nComp + monto)
  seleccionados = signal<Set<string>>(new Set());

  ngOnInit() {
    this.cargarProveedores();
  }

  // --- MÉTODOS DE DATOS ---

  cargarProveedores() {
    this.loading.set(true);
    this.error.set(null);

    this.proveedorService.getProveedoresPendientes().subscribe({
      next: (data: Proveedor[]) => {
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

  enviarSeleccionados() {
    const aEnviar = this.proveedores().filter(p =>
      this.seleccionados().has(this.getProveedorKey(p))
    );

    if (aEnviar.length === 0) return;

    this.loading.set(true);
    this.validationErrors.set([]);

    this.interbankingService.exportarSeleccionados(aEnviar).subscribe({
      next: (blob: Blob) => {
        this.loading.set(false);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'interbanking.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        // 'err' ya es el arreglo de cadenas que envió InterbankingService
        if (Array.isArray(err)) {
          this.validationErrors.set(err);
        } else {
          this.validationErrors.set(['No se pudo generar el archivo .txt']);
        }
      }
    });
  }

  cerrarErroresValidation(): void {
    this.validationErrors.set([]);
  }

  // --- CÁLCULOS Y COMPUTED ---

  proveedoresFiltrados = computed(() => {
    const desde = this.desde();
    const hasta = this.hasta();
    const data = this.proveedores();

    if (!desde && !hasta) return data;

    return data.filter(p => {
      const fecha = new Date(p.fecha);
      if (desde && fecha < desde) return false;
      if (hasta && fecha > hasta) return false;
      return true;
    });
  });

  todosSeleccionados = computed(() =>
    this.proveedoresFiltrados().length > 0 &&
    this.proveedoresFiltrados().every(p =>
      this.seleccionados().has(this.getProveedorKey(p))
    )
  );

  total = computed(() =>
    this.proveedoresFiltrados().reduce((acc, p) => acc + p.monto, 0)
  );

  // --- MANEJADORES DE EVENTOS DE COMPONENTES HIJOS ---

  toggleSeleccion(proveedor: Proveedor) {
    const ids = new Set(this.seleccionados());
    const key = this.getProveedorKey(proveedor);

    if (ids.has(key)) {
      ids.delete(key);
    } else {
      ids.add(key);
    }

    this.seleccionados.set(ids);
  }

  toggleTodos() {
    const seleccionados = new Set(this.seleccionados());

    if (this.todosSeleccionados()) {
      this.proveedoresFiltrados().forEach(p =>
        seleccionados.delete(this.getProveedorKey(p))
      );
    } else {
      this.proveedoresFiltrados().forEach(p =>
        seleccionados.add(this.getProveedorKey(p))
      );
    }

    this.seleccionados.set(seleccionados);
  }

  onDesdeChange(value: string): void {
    this.desde.set(value ? new Date(value) : null);
  }

  onHastaChange(value: string): void {
    this.hasta.set(value ? new Date(value) : null);
  }

  limpiarFiltroFechas(): void {
    this.desde.set(null);
    this.hasta.set(null);
  }

  // --- NAVEGACIÓN ---

  goBack(): void {
    this.location.back();
  }

  // --- HELPERS PRIVADOS ---

  private getProveedorKey(p: Proveedor): string {
    return `${p.nComp}|${p.monto}`;
  }

  private getDefaultDesde(): Date {
    const date = new Date();
    date.setMonth(date.getMonth() - 2);
    return date;
  }

  private getDefaultHasta(): Date {
    return new Date();
  }
}