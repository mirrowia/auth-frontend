import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../components/auth-layout/auth-layout.component';

@Component({
  selector: 'app-password-recovery',
  standalone: true,
  imports: [CommonModule, FormsModule, AuthLayoutComponent],
  templateUrl: './password-recovery.component.html',
})
export class PasswordRecoveryComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = '';

  error = signal('');
  success = signal('');
  loading = signal(false);

  requestReset(): void {
    if (this.loading()) {
      return;
    }

    this.error.set('');
    this.success.set('');

    if (!this.email.trim()) {
      this.error.set('Ingrese su correo electrónico.');
      return;
    }

    this.loading.set(true);

    this.authService.requestPasswordReset(this.email.trim()).subscribe({
      next: (response) => {
        this.loading.set(false);

        this.success.set(
          response.message ||
            'Si el email está registrado, recibirás un enlace para restablecer la contraseña.',
        );
      },

      error: (err) => {
        this.loading.set(false);

        console.error('Error al solicitar recuperación:', err);

        this.error.set('No se pudo procesar la solicitud. Intente nuevamente.');
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/auth/login']);
  }
}
