import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { UserUpdateRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './user-edit.component.html'
})
export class UserEditComponent implements OnInit {
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private cdr = inject(ChangeDetectorRef);

  userId: number | null = null;
  nombre = '';
  apellido = '';
  correo = '';
  username = '';
  role = 'USER';
  active = true;

  lastLogin: string | Date | null = null;
  createdAt: string | Date | null = null;

  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.userId = Number(idParam);
      this.obtenerUsuario(this.userId);
    }
  }

  obtenerUsuario(id: number): void {
    this.loading = true;
    this.error = null;

    this.userService.getUsuarioById(id).subscribe({
      next: (user) => {
        this.nombre = user.name || '';
        this.apellido = user.lastName || '';
        this.username = user.username;
        this.correo = user.email || '';
        this.role = user.role || 'USER';
        this.active = user.active;

        this.lastLogin = user.lastLogin || null;
        this.createdAt = user.createdAt || null;

        this.loading = false;
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Error al obtener el usuario:', err);
        this.error = 'No se pudieron cargar los datos del usuario.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateUser(): void {
    if (!this.userId) return;

    this.loading = true;
    this.error = null;

    const request: UserUpdateRequest = {
      name: this.nombre,
      lastName: this.apellido,
      username: this.username,
      email: this.correo,
      role: this.role,
      active: this.active
    };

    this.userService.updateUsuario(this.userId, request).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        console.error('Error al actualizar usuario:', err);
        this.error = 'Ocurrió un error al intentar actualizar el usuario.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cambiarClave(): void {
    if (!this.userId) return;
    this.router.navigate(['/admin/users/change-password', this.userId]);
  }

  goBack(): void {
    this.location.back();
  }
}