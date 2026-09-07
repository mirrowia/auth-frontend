import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { Usuario } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-list.component.html'
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);
  private location = inject(Location);

  usuarios = signal<Usuario[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.loading.set(false);
        
      },
      error: (err) => {
        console.error('Error al obtener usuarios:', err);
        this.error.set('No se pudo cargar la lista de usuarios.');
        this.loading.set(false);
      }
    });
  }

  editarUsuario(usuario: Usuario): void {
    this.router.navigate(['/admin/users/edit', usuario.id]);
  }

  eliminarUsuario(id: number): void {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

    this.userService.deleteUsuario(id).subscribe({
      next: () => {
        this.usuarios.update(lista => lista.filter(u => u.id !== id));
      },
      error: (err) => {
        console.error('Error al eliminar:', err);
        alert('Ocurrió un error al intentar eliminar el usuario.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }
}