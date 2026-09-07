import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const cleanUrl = state.url.split('?')[0];

  // Verificamos si existe el token guardado
  if (authService.isAuthenticated()) {
    return true;
  }



  // Envia la información de forma invisible en el estado de la navegación
  router.navigate(['/auth/login'], {
    state: { returnUrl: cleanUrl }
  });

  return false;
};