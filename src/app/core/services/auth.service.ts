import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ConfigService } from './config.service';
import { RegisterRequest, RegisterResponse, LoginRequest, LoginResponse } from '../models/auth.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);

  private readonly TOKEN_KEY = 'interbankingToken';
  private readonly USERNAME_KEY = 'username';

  // Inyectamos el ConfigService
  private configService = inject(ConfigService);
  private http = inject(HttpClient);

  // Usamos un getter para obtener la URL del ConfigService
  private get apiUrl(): string {
    return this.configService.apiUrl;
  }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/auth/register`, data);
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, data)
      .pipe(
        tap(response => {
          this.saveToken(response.token);
          this.saveUsername(response.username);
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USERNAME_KEY);
    
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUsername(): string | null {
    return localStorage.getItem(this.USERNAME_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Extrae la lista de roles desde el payload del JWT
  getRoles(): string[] {
    const token = this.getToken();
    if (!token) return [];

    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return [];

      // Decodificación UTF-8 segura de Base64URL
      const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );

      const decoded = JSON.parse(jsonPayload);

      // Busca el claim donde Spring Security suele empaquetar los roles
      const roles = decoded.roles || decoded.authorities || decoded.role || [];

      if (typeof roles === 'string') {
        return [roles];
      }

      return Array.isArray(roles) ? roles : [];
    } catch (error) {
      console.error('Error al decodificar el token JWT:', error);
      return [];
    }
  }

  // Verifica si el usuario posee un rol específico.
  hasRole(requiredRole: string): boolean {
    const roles = this.getRoles();
    const cleanRequiredRole = requiredRole.replace(/^ROLE_/, '');

    return roles.some(role => {
      const cleanRole = role.replace(/^ROLE_/, '');
      return cleanRole === cleanRequiredRole;
    });
  }

  private saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private saveUsername(username: string): void {
    localStorage.setItem(this.USERNAME_KEY, username);
  }
}