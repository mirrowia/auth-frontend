import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'interbanking/proveedores',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.routes)
  },
  {
    path: 'interbanking',
    loadChildren: () =>
      import('./features/interbanking/interbanking.routes')
        .then(m => m.routes)
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/pages/admin-panel/admin-panel.component')
        .then(m => m.AdminPanelComponent)
    // canActivate: [adminGuard]
  },
  {
    path: 'admin/users',
    loadComponent: () => 
      import('./features/admin/pages/user-list/user-list.component').then(m => m.UserListComponent)
  },
  {
    path: 'admin/users/edit/:id',
    loadComponent: () => import('./features/admin/pages/user-edit/user-edit.component')
      .then(m => m.UserEditComponent)
  },
  {
    path: 'admin/users/change-password/:id',
    loadComponent: () => import('./features/admin/pages/user-change-password/user-change-password.component')
      .then(m => m.UserChangePasswordComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];