import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { UserUpdateRequest, Usuario } from '../models/user.model';
import { ConfigService } from './config.service';
import { AuthService } from './auth.service';
import { RegisterRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private configService = inject(ConfigService);
  private authService = inject(AuthService);

  private get apiUrl(): string {
    return `${this.configService.apiUrl}/users`;
  }

  // OBETENER LISTADO DE USUARIOS
  getUsuarios(): Observable<Usuario[]> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // OBETENER USUARIO POR ID
  getUsuarioById(id: number): Observable<Usuario> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  // CREAR USUARIO NUEVO
  createUsuario(request: RegisterRequest): Observable<Usuario> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.post<Usuario>(this.apiUrl, request);
  }

  // ACTUALIZAR USUARIO
  updateUsuario(id: number, request: UserUpdateRequest): Observable<void> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.put<void>(`${this.apiUrl}/${id}`, request);
  }

  // ELIMINAR USUARIO POR ID
  deleteUsuario(id: number): Observable<void> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // CAMBIO DE CLAVE
  changePassword(id: number, password: string): Observable<void> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    return this.http.patch<void>(`${this.apiUrl}/${id}/change-password`, { password });
  }
}