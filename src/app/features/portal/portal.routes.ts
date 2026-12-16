import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'applications',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/application-selection/application-selection.component')
        .then(m => m.ApplicationSelectionComponent)
  },
  {
    path: '',
    redirectTo: 'applications',
    pathMatch: 'full'
  }
];