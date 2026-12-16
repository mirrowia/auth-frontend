import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const cleanUrl = state.url.split('?')[0];

  return authService.session().pipe(
    map((session) =>
      session.authenticated
        ? true
        : router.createUrlTree(['/auth/login'], {
            queryParams: {
              returnUrl: cleanUrl,
            },
          }),
    ),
    catchError((error) => {
      console.warn('No se pudo verificar la sesión. Redirigiendo al login.', error);

      return of(
        router.createUrlTree(['/auth/login'], {
          queryParams: {
            returnUrl: cleanUrl,
            serverUnavailable: 'true',
          },
        }),
      );
    }),
  );
};
