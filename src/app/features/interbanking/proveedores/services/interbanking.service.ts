import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, from, throwError } from 'rxjs';
import { Proveedor } from '../models/proveedor.model';
import { ConfigService } from '../../../../core/services/config.service';

@Injectable({
  providedIn: 'root'
})
export class InterbankingService {
  private http = inject(HttpClient);
  private configService = inject(ConfigService);

  private get apiUrl(): string {
    return `${this.configService.apiUrl}/interbanking`;
  }

  exportarSeleccionados(proveedores: Proveedor[]): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/seleccionados`, proveedores, {
      responseType: 'blob'
    }).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.error instanceof Blob && err.error.type.includes('json')) {
          return from(
            err.error.text().then(text => {
              const errorJson = JSON.parse(text);
              // Lanza el array de strings directamente
              throw errorJson.errors || [errorJson.message];
            })
          );
        }
        return throwError(() => err);
      })
    );
  }
}