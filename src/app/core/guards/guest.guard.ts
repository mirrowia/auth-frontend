import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.session().pipe(
    map((session) =>
      session.authenticated ? router.createUrlTree(['/portal/applications']) : true,
    ),
    catchError((error) => {
      console.warn('No se pudo verificar la sesión. Se permitirá acceder al login.', error);

      return of(true);
    }),
  );
};
