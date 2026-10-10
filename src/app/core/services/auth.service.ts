import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map, catchError, of } from 'rxjs';
import { ConfigService } from './config.service';
import { LoginRequest, LoginResponse, MeResponse, SessionResponse, TokenResponse } from '../models/auth.model';
import { PasswordResetResponse } from '../../features/auth/models/password-recovery.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly router = inject(Router);
  private readonly configService = inject(ConfigService);
  private readonly http = inject(HttpClient);
  private readonly USERNAME_KEY = 'username';
  private readonly currentUser = signal<MeResponse | null>(null);
  private get apiUrl(): string {
     return this.configService.apiUrl;
  }

  login(
    data: LoginRequest
  ): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/auth/login`,
        data,
        {
          withCredentials: true
        }
      );
  }

  session(): Observable<SessionResponse> {

    return this.http
      .get<SessionResponse>(
        `${this.apiUrl}/auth/session`,
        {
          withCredentials: true
        }
      );
  }

  me(): Observable<MeResponse> {

    return this.http
      .get<MeResponse>(
        `${this.apiUrl}/auth/me`,
        {
          withCredentials: true
        }
      )
      .pipe(
        tap(user => {

          this.currentUser.set(user);

          localStorage.setItem(
            this.USERNAME_KEY,
            user.username
          );

        })
      );
  }

  logout(): Observable<void> {

    return this.http
      .post<void>(
        `${this.apiUrl}/auth/logout`,
        {},
        {
          withCredentials: true
        }
      )
      .pipe(
        tap(() => {

          this.currentUser.set(null);

          this.router.navigate([
            '/auth/login'
          ]);

        })
      );
  }

  refresh(): Observable<TokenResponse> {

    return this.http
      .post<TokenResponse>(
        `${this.apiUrl}/auth/refresh`,
        {},
        {
          withCredentials: true
        }
      );
  }

  getUsername(): string | null {

    return this.currentUser()?.username
      ?? localStorage.getItem(
        this.USERNAME_KEY
      );
  }

  isAuthenticated(): Observable<boolean> {

    return this.me().pipe(
      map(() => true),

      catchError(err => {

        if (err.status === 401) {

          this.currentUser.set(null);

          return of(false);
        }

        throw err;
      })
    );
  }

  hasRole(
    requiredRole: string
  ): boolean {

    const user = this.currentUser();

    if (!user) {
      return false;
    }

    const cleanRequiredRole =
      requiredRole.replace(/^ROLE_/, '');

    return user.applications.some(
      application => {

        const cleanRole =
          application.roleName.replace(
            /^ROLE_/,
            ''
          );

        return cleanRole === cleanRequiredRole;
      }
    );
  }

  hasRoleForApplication(
    applicationCode: string,
    requiredRole: string
  ): boolean {
    const user = this.currentUser();

    if (!user) {
      return false;
    }

    const cleanRequiredRole = requiredRole.replace(/^ROLE_/, '');

    return user.applications.some(application => {
      const cleanRole = application.roleName.replace(/^ROLE_/, '');

      return (
        application.applicationCode === applicationCode &&
        cleanRole === cleanRequiredRole
      );
    });
  }

  selectApplication(
    applicationCode: string
  ): Observable<void> {

    return this.http
      .post<void>(
        `${this.apiUrl}/auth/select-application`,
        {
          applicationCode
        },
        {
          withCredentials: true
        }
      );
  }

  requestPasswordReset(
    email: string
  ): Observable<PasswordResetResponse> {

    return this.http
      .post<PasswordResetResponse>(
        `${this.apiUrl}/auth/password-reset/request`,
        {
          email
        },
        {
          withCredentials: true
        }
      );
  }

  confirmPasswordReset(
    token: string,
    newPassword: string
  ): Observable<PasswordResetResponse> {

    return this.http
      .post<PasswordResetResponse>(
        `${this.apiUrl}/auth/password-reset/confirm`,
        {
          token,
          newPassword
        },
        {
          withCredentials: true
        }
      );
  }

  changeUserPassword(
    userId: number,
    newPassword: string
  ): Observable<TokenResponse> {
    return this.http.patch<TokenResponse>(
      `${this.apiUrl}/auth/users/${userId}/password`,
      { newPassword },
      {
        withCredentials: true
      }
    );
  }
}