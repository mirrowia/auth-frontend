import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const cleanUrl = state.url.split('?')[0];

  return authService.session().pipe(

    map(session =>
      session.authenticated
        ? true
        : router.createUrlTree(
            ['/auth/login'],
            {
              queryParams: {
                returnUrl: cleanUrl
              }
            }
          )
    )

  );
};