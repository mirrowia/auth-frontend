
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppConfig {
  apiUrl: string;
  webUrl: string;
  applications: {
    PAGO_PROVEEDORES: string;
    AUTH: string;
  };
  /**
   * API (termina en /api) de las otras aplicaciones, para leer sus novedades.
   * Opcional: Auth usa apiUrl.
   */
  applicationsApi?: {
    PAGO_PROVEEDORES?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private config!: AppConfig;

  constructor(private http: HttpClient) {}

  loadAppConfig(): Promise<void> {
    return firstValueFrom(
      this.http.get<AppConfig>('/config.json')
    ).then((data) => {
      if (
        !data?.apiUrl ||
        !data?.webUrl ||
        !data?.applications?.PAGO_PROVEEDORES ||
        !data?.applications?.AUTH
      ) {
        throw new Error('La configuración de la aplicación está incompleta.');
      }

      this.config = data;
    });
  }

  get apiUrl(): string {
    return this.config.apiUrl;
  }

  get webUrl(): string {
    return this.config.webUrl;
  }

  /** API de la aplicación (termina en /api). Vacío si no está configurada. */
  getApplicationApiUrl(applicationCode: string): string {
    if (applicationCode === 'AUTH') {
      return this.config.apiUrl;
    }

    return this.config.applicationsApi?.[
      applicationCode as keyof NonNullable<AppConfig['applicationsApi']>
    ] || '';
  }

  getApplicationUrl(applicationCode: string): string {
    return this.config.applications[
      applicationCode as keyof AppConfig['applications']
    ] || '';
  }
}
