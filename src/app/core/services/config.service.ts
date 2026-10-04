import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppConfig {
  apiUrl: string;
  webUrl: string;
  applications: {
    PAGO_PROVEEDORES: string;
    INTERBANKING: string;
    AUTH: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private config!: AppConfig;

  constructor(private http: HttpClient) {}

  // Hace el GET directamente a la raíz de Nginx
  loadAppConfig(): Promise<void> {
    return firstValueFrom(this.http.get<AppConfig>('/config.json'))
      .then((data) => {
        this.config = data;
      })
      .catch((error) => {
        console.error('Error al cargar config.json:', error);
      });
  }

  // Getters para usar en los componentes/servicios
  get apiUrl(): string {
    return this.config?.apiUrl || 'http://localhost:8080/api';
  }

  get webUrl(): string {
    return this.config?.webUrl || 'http://localhost:4200';
  }

  getApplicationUrl(applicationCode: string): string {
    return this.config?.applications?.[
      applicationCode as keyof AppConfig['applications']
    ] || '';
  }
}