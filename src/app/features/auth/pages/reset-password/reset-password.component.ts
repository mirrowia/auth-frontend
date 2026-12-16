import {Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../components/auth-layout/auth-layout.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthLayoutComponent],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  token = '';

  newPassword = '';
  confirmPassword = '';

  error = signal('');
  success = signal('');
  loading = signal(false);

  ngOnInit(): void {

    this.token =
      this.route.snapshot.queryParamMap.get('token') || '';

    if (!this.token) {
      this.error.set(
        'El enlace de recuperación no es válido.'
      );
    }
  }

  resetPassword(): void {

    if (this.loading()) {
      return;
    }

    this.error.set('');
    this.success.set('');

    if (!this.token) {
      this.error.set(
        'El enlace de recuperación no es válido.'
      );
      return;
    }

    if (!this.newPassword) {
      this.error.set(
        'Ingrese una nueva contraseña.'
      );
      return;
    }

    if (this.newPassword.length < 8) {
      this.error.set(
        'La contraseña debe tener al menos 8 caracteres.'
      );
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.error.set(
        'Las contraseñas no coinciden.'
      );
      return;
    }

    this.loading.set(true);

    this.authService
      .confirmPasswordReset(
        this.token,
        this.newPassword
      )
      .subscribe({

        next: response => {

          this.loading.set(false);

          this.success.set(
            response.message ||
            'Contraseña restablecida correctamente.'
          );

          this.newPassword = '';
          this.confirmPassword = '';

          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2500);
        },

        error: err => {

          this.loading.set(false);

          console.error(
            'Error al restablecer contraseña:',
            err
          );

          if (err.status === 401) {

            this.error.set(
              'El enlace de recuperación es inválido o ya no está disponible.'
            );

          } else if (err.status === 400) {

            this.error.set(
              err?.error?.message ||
              'El enlace de recuperación no es válido.'
            );

          } else if (err.status === 0) {

            this.error.set(
              'No se pudo conectar con el servidor de autenticación.'
            );

          } else {

            this.error.set(
              'No se pudo restablecer la contraseña. Intente nuevamente.'
            );
          }
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/auth/login']);
  }
}