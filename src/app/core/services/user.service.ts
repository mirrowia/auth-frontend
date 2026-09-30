import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigService } from './config.service';
import { RegisterRequest } from '../models/auth.model';
import { Application } from '../models/application.model';
import { Role } from '../models/role.model';
import { UserApplicationAccessRequest, UserApplicationRole } from '../models/user-application-role.model';
import { User, UserUpdateRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly http = inject(HttpClient);
  private readonly configService = inject(ConfigService);

  private get baseUrl(): string {
    return this.configService.apiUrl;
  }

  private get apiUrl(): string {
    return `${this.baseUrl}/users`;
  }

  /**
   * Obtener listado de usuarios.
   */
  getUsuarios(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  /**
   * Obtener usuario por ID.
   */
  getUsuarioById(id: number): Observable<User> {
    return this.http.get<User>(
      `${this.apiUrl}/${id}`
    );
  }

  /**
   * Crear usuario nuevo.
   */
  createUsuario(
    request: RegisterRequest
  ): Observable<User> {
    return this.http.post<User>(
      this.apiUrl,
      request
    );
  }

  /**
   * Actualizar usuario.
   */
  updateUsuario(
    id: number,
    request: UserUpdateRequest
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  /**
   * Eliminar usuario por ID.
   */
  deleteUsuario(
    id: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

  /**
   * Cambio de clave.
   */
  changePassword(
    id: number,
    password: string
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/change-password`,
      { password }
    );
  }

  /**
   * Obtener aplicaciones disponibles.
   */
  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>(
      `${this.baseUrl}/applications`
    );
  }

  /**
   * Obtener roles disponibles.
   */
  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(
      `${this.baseUrl}/roles`
    );
  }

  /**
   * Obtener aplicaciones y roles asignados a un usuario.
   */
  getUserApplications(
    userId: number
  ): Observable<UserApplicationRole[]> {
    return this.http.get<UserApplicationRole[]>(
      `${this.apiUrl}/${userId}/applications`
    );
  }

  /**
   * Actualizar aplicaciones y roles de un usuario.
   */
  updateUserApplications(
    userId: number,
    accesses: UserApplicationAccessRequest[]
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${userId}/applications`,
      accesses
    );
  }
}