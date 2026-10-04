import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfigService } from '../../../../core/services/config.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  private readonly configService = inject(ConfigService);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';

  error = signal('');
  loading = signal(false);

  returnUrl = '/';

  ngOnInit(): void {
    this.returnUrl =
      this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  login(): void {
    if (this.loading()) {
      return;
    }

    this.error.set('');

    if (!this.username.trim() || !this.password) {
      this.error.set('Ingrese usuario y contraseña.');
      return;
    }

    this.loading.set(true);

    this.authService
      .login({
        username: this.username.trim(),
        password: this.password
      })
      .subscribe({
        next: response => {

          const applications = response.applications;

          this.loading.set(false);

          if (!applications || applications.length === 0) {
            this.error.set(
              'El usuario no tiene aplicaciones asignadas, solicite el acceso a un administrador.'
            );
            return;
          }

          if (this.returnUrl && this.returnUrl !== '/') {
            window.location.href = this.returnUrl;
            return;
          }

          this.router.navigate(['/portal/applications']);
        },

        error: err => {
          this.loading.set(false);

          console.error(
            'Error de login:',
            err
          );

          if (err.status === 401) {
            this.error.set(
              'Usuario o contraseña inválidos.'
            );
          } else if (err.status === 0) {
            this.error.set(
              'No se pudo conectar con el servidor de autenticación.'
            );
          } else {
            this.error.set(
              err?.error?.message ||
              'Ocurrió un error al iniciar sesión.'
            );
          }
        }
      });
  }

  forgotPassword(): void {
    this.router.navigate(['/auth/password-recovery']);
  }

  goBack(): void {
    window.location.href =
      this.configService.webUrl;
  }
}