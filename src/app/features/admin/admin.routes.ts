import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'users',
    pathMatch: 'full'
  },
  {
    path: 'users',
    canActivate: [
      roleGuard('AUTH', ['SUPERADMIN'])
    ],
    loadComponent: () =>
      import('./user/pages/users-page/users-page.component')
        .then(m => m.UsersPageComponent)
  },
  {
    path: 'mail-config',
    canActivate: [
      roleGuard('AUTH', ['SUPERADMIN'])
    ],
    loadComponent: () =>
      import('./mail-config/pages/mail-config-page/mail-config-page.component')
        .then(m => m.MailConfigPageComponent)
  }
];