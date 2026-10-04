import { Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/login/login.component')
        .then(m => m.LoginComponent)
  },
  {
    path: 'password-recovery',
    loadComponent: () =>
      import('./pages/password-recovery/password-recovery.component')
        .then(m => m.PasswordRecoveryComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./pages/reset-password/reset-password.component')
        .then(m => m.ResetPasswordComponent)
  }
];