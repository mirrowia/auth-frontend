import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },

  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.routes)
  },

  {
    path: 'portal',
    loadChildren: () =>
      import('./features/portal/portal.routes')
        .then(m => m.routes)
  },

  {
    path: 'admin',
    loadChildren: () =>
      import('./features/admin/admin.routes')
        .then(m => m.routes)
  },

  {
    path: '**',
    redirectTo: 'auth/login'
  }
];