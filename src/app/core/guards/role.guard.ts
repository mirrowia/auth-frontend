import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const roleGuard = (
  applicationCode: string,
  allowedRoles: string[]
): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.me().pipe(
      map(user => {
        const hasPermission = allowedRoles.some(role =>
          user.applications.some(application =>
            application.applicationCode === applicationCode &&
            application.roleName.replace(/^ROLE_/, '') === role
          )
        );

        return hasPermission
          ? true
          : router.createUrlTree(['/unauthorized']);
      })
    );
  };
};