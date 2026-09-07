import { Component, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-panel.component.html'
})
export class AdminPanelComponent {
  private location = inject(Location);
  private router = inject(Router);

  // Navegar a las vistas correspondientes
  registrarUsuario(): void {
    // Redirige al componente de registro
    this.router.navigate(['/auth/register']);
  }

  editarUsuario(): void {
    // Redirige a la lista de usuarios
    this.router.navigate(['/admin/users']);
  }

  goBack(): void {
    this.router.navigate(['/interbanking/proveedores']);
  }
}