import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, map, of } from 'rxjs';
import { ConfigService } from './config.service';
import {
  ApplicationReleaseUpdates,
  ReleaseNotes,
  ReleaseSeen,
} from '../models/release-notes.model';

const NOTES_FILE = 'release-notes.json';

@Injectable({
  providedIn: 'root',
})
export class ReleaseNotesService {
  private readonly configService = inject(ConfigService);
  private readonly http = inject(HttpClient);

  private get apiUrl(): string {
    return this.configService.apiUrl;
  }

  /**
   * Notas publicadas por el frontend de la aplicación (public/release-notes.json).
   * Devuelve null si la aplicación no publica notas o no se pueden leer.
   */
  getNotes(applicationCode: string): Observable<ReleaseNotes | null> {
    const url = this.getNotesUrl(applicationCode);

    if (!url) {
      return of(null);
    }

    // fetch en lugar de HttpClient: el interceptor agrega withCredentials a
    // todas las solicitudes y el archivo de otra aplicación se publica con
    // CORS abierto (sin cookies). no-store evita leer una copia vieja.
    return from(
      fetch(url, { credentials: 'omit', cache: 'no-store' }).then(response =>
        response.ok ? (response.json() as Promise<ReleaseNotes>) : null,
      ),
    ).pipe(
      map(notes => (Array.isArray(notes?.versiones) && notes.versiones.length > 0 ? notes : null)),
      catchError(() => of(null)),
    );
  }

  getSeen(): Observable<ReleaseSeen[]> {
    return this.http
      .get<ReleaseSeen[]>(`${this.apiUrl}/release-notes/seen`, {
        withCredentials: true,
      })
      .pipe(catchError(() => of([])));
  }

  markSeen(applicationCode: string, version: string): Observable<ReleaseSeen> {
    return this.http.put<ReleaseSeen>(
      `${this.apiUrl}/release-notes/seen/${encodeURIComponent(applicationCode)}`,
      { version },
      { withCredentials: true },
    );
  }

  /**
   * Calcula qué hay de nuevo para el usuario. Si nunca vio las novedades
   * de la aplicación, solo cuenta como nueva la última versión.
   */
  buildUpdates(
    applicationCode: string,
    notes: ReleaseNotes,
    lastSeenVersion: string | null,
  ): ApplicationReleaseUpdates {
    const sorted = [...notes.versiones].sort((a, b) => compareVersions(b.version, a.version));
    const latestVersion = sorted[0].version;

    const newVersions = new Set(
      sorted
        .filter(entry =>
          lastSeenVersion
            ? compareVersions(entry.version, lastSeenVersion) > 0
            : entry.version === latestVersion,
        )
        .map(entry => entry.version),
    );

    const versions = sorted.filter(entry => entry.cambios.length > 0);

    const newCount = versions
      .filter(entry => newVersions.has(entry.version))
      .reduce((total, entry) => total + entry.cambios.length, 0);

    return { applicationCode, latestVersion, versions, newVersions, newCount };
  }

  private getNotesUrl(applicationCode: string): string | null {
    // Las notas de Auth las publica este mismo frontend
    if (applicationCode === 'AUTH') {
      return `/${NOTES_FILE}`;
    }

    const applicationUrl = this.configService.getApplicationUrl(applicationCode);

    if (!applicationUrl) {
      return null;
    }

    try {
      const base = applicationUrl.endsWith('/') ? applicationUrl : `${applicationUrl}/`;
      return new URL(NOTES_FILE, new URL(base, window.location.origin)).toString();
    } catch {
      return null;
    }
  }
}

/** Compara versiones X.Y.Z. Negativo si a < b, positivo si a > b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(part => Number.parseInt(part, 10) || 0);
  const pb = b.split('.').map(part => Number.parseInt(part, 10) || 0);

  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }

  return 0;
}
