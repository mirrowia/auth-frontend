import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Identidad visual del cliente.
 *
 * Se carga en tiempo de ejecución desde /brand/brand.json.
 * En el contenedor, /brand/ se arma al arrancar según la variable BRAND
 * (ver docker-entrypoint.d/30-select-brand.sh). Los colores viven en
 * /brand/theme.css y se cargan desde index.html.
 */
export interface Brand {
  companyName: string;
  applicationName: string;
  title: string;
}

const DEFAULT_BRAND: Brand = {
  companyName: '',
  applicationName: 'Sistema de aplicaciones',
  title: 'Sistema de aplicaciones',
};

@Injectable({
  providedIn: 'root',
})
export class BrandService {
  private readonly http = inject(HttpClient);
  private readonly _brand = signal<Brand>(DEFAULT_BRAND);

  readonly brand = this._brand.asReadonly();

  async loadBrand(): Promise<void> {
    try {
      const data = await firstValueFrom(this.http.get<Partial<Brand>>('/brand/brand.json'));
      this._brand.set({ ...DEFAULT_BRAND, ...data });
    } catch (error) {
      console.warn('No se pudo cargar la marca. Se usarán valores por defecto.', error);
    }
  }
}
