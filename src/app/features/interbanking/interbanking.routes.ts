import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    children: [

      {
        path: '',
        redirectTo: 'proveedores',
        pathMatch: 'full'
      },

      {
        path: 'proveedores',
        loadComponent: () =>
          import('./proveedores/pages/proveedor-list/proveedor-list.component')
            .then(c => c.ProveedorListComponent)
      }

    ]
  }
];