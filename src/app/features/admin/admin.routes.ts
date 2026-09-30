import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'users',
    pathMatch: 'full'
  },

  {
    path: 'users',
    loadComponent: () =>
      import('./user/pages/users-page/users-page.component')
        .then(m => m.UsersPageComponent)
  }
];