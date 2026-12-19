import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigService } from './config.service';
import {
  NewSupportReport,
  SupportContext,
  SupportReport,
} from '../models/support-report.model';

/** Límites que también valida el backend. */
export const SUPPORT_MAX_IMAGES = 5;
export const SUPPORT_MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const SUPPORT_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const SUPPORT_MAX_MESSAGE_LENGTH = 10000;

/** Aviso cuando no hay cuenta de correo configurada. */
export const SUPPORT_MAIL_NOT_CONFIGURED_MESSAGE =
  'Falta configurar una cuenta de correo. Un SUPERADMIN debe cargarla en Administración → Cuenta de correo.';

@Injectable({
  providedIn: 'root',
})
export class SupportReportService {
  private readonly configService = inject(ConfigService);
  private readonly http = inject(HttpClient);

  private get baseUrl(): string {
    return `${this.configService.apiUrl}/support-reports`;
  }

  getContext(): Observable<SupportContext> {
    return this.http.get<SupportContext>(`${this.baseUrl}/context`);
  }

  create(report: NewSupportReport): Observable<SupportReport> {
    const body = new FormData();
    body.append('applicationCode', report.applicationCode);
    body.append('type', report.type);
    body.append('message', report.message);
    report.images.forEach(image => body.append('images', image, image.name));

    return this.http.post<SupportReport>(this.baseUrl, body);
  }

  getMine(): Observable<SupportReport[]> {
    return this.http.get<SupportReport[]>(`${this.baseUrl}/mine`);
  }

  getForReview(): Observable<SupportReport[]> {
    return this.http.get<SupportReport[]>(`${this.baseUrl}/review`);
  }

  approve(id: number): Observable<SupportReport> {
    return this.http.post<SupportReport>(`${this.baseUrl}/${id}/approve`, {});
  }

  reject(id: number, reason: string): Observable<SupportReport> {
    return this.http.post<SupportReport>(`${this.baseUrl}/${id}/reject`, {
      reason: reason.trim() || null,
    });
  }

  getAttachment(reportId: number, attachmentId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${reportId}/attachments/${attachmentId}`, {
      responseType: 'blob',
    });
  }
}
