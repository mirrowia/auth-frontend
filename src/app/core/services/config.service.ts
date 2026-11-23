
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

  getApplicationUrl(applicationCode: string): string {
    return this.config.applications[
      applicationCode as keyof AppConfig['applications']
    ] || '';
  }
}
