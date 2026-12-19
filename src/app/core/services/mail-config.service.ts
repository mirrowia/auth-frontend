import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigService } from './config.service';
import { MailConfig, MailConfigRequest, MailConfigTestResult } from '../models/mail-config.model';

@Injectable({
  providedIn: 'root',
})
export class MailConfigService {
  private readonly configService = inject(ConfigService);
  private readonly http = inject(HttpClient);

  private get baseUrl(): string {
    return `${this.configService.apiUrl}/mail-config`;
  }

  get(): Observable<MailConfig> {
    return this.http.get<MailConfig>(this.baseUrl);
  }

  save(request: MailConfigRequest): Observable<MailConfig> {
    return this.http.put<MailConfig>(this.baseUrl, request);
  }

  sendTest(): Observable<MailConfigTestResult> {
    return this.http.post<MailConfigTestResult>(`${this.baseUrl}/test`, {});
  }
}
