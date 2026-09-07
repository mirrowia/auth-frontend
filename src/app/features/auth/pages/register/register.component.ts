import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Location, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { RegisterRequest } from '../../../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private userService = inject(UserService);
  private location = inject(Location);
  private cdr = inject(ChangeDetectorRef);

  nombre = '';
  apellido = '';
  correo = '';
  username = '';
  password = '';
  confirmPassword = '';
  role = 'USER';

  error = '';
  successMessage = '';
  loading = false;


  register(): void {
    this.error = '';

    // Validaciones locales básicas
    if (!this.nombre || !this.apellido || !this.correo || !this.username || !this.password) {
      this.error = 'Por favor, completa todos los campos.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    this.loading = true;

    // Mapeo ajustado a los nombres del DTO del Backend
    const payload: RegisterRequest = {
      name: this.nombre,
      lastName: this.apellido,
      email: this.correo,
      username: this.username,
      password: this.password,
      role: this.role
    };

    this.userService.createUsuario(payload).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = '¡Usuario creado exitosamente!';
        this.resetForm();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Error al registrar el usuario';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.nombre = '';
    this.apellido = '';
    this.correo = '';
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
    this.role = 'USER';
  }

  goBack(): void {
    this.location.back();
  }
}