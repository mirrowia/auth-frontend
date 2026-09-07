import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  // 1. Si es login o registro pasa directamente
  if (req.url.includes('/auth/login') || req.url.includes('/auth/register')) {
    return next(req);
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  // 2. Clona request con token si existe
  let requestToPass = req;

  if (token && token !== 'null' && token !== 'undefined') {
    requestToPass = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 3. Envia la petición y escucha la respuesta con pipe(catchError)
  return next(requestToPass).pipe(
    catchError((error: HttpErrorResponse) => {

      // captura la respuesta 401 del JwtAuthenticationEntryPoint
      if (error.status === 401) {
        
        // error.error contiene el objeto JSON que envió Spring Boot:
        // { status: 401, error: "UNAUTHORIZED", message: "Acceso no autorizado...", path: "..." }
        const backendMessage = error.error?.message || 'Sesión expirada o no autorizada';

        console.warn('Error de Autenticación [401]:', backendMessage);

        // Cerrar sesión automática en Angular y redirigir a Login
        authService.logout(); 

        router.navigate(['/login']);
      }

      // Propagar el error para que los componentes o services puedan reaccionar si se necesitan
      return throwError(() => error);
    })
  );
};