import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { UserApplicationRole } from '../../../../core/models/user-application-role.model';
import { ConfigService } from '../../../../core/services/config.service';

@Component({
  selector: 'app-application-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './application-selection.component.html'
})
export class ApplicationSelectionComponent implements OnInit {
  private readonly configService = inject(ConfigService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  applications = signal<UserApplicationRole[]>([]);
  loading = signal(true);
  selecting = signal(false);
  error = signal('');

  ngOnInit(): void {
    this.loadApplications();
  }

  private loadApplications(): void {
    this.loading.set(true);
    this.error.set('');

    this.authService.me().subscribe({
      next: user => {
        const applications = user.applications.filter(application =>
          application.applicationCode !== 'AUTH' ||
          application.roleName === 'ADMIN'
        );

        this.applications.set(applications);
        this.loading.set(false);

      },
      error: err => {
        console.error('Error obteniendo aplicaciones:', err);
        this.loading.set(false);
        this.error.set('No se pudieron obtener las aplicaciones disponibles.');
      }
    });
  }

  selectApplication(application: UserApplicationRole): void {
    if (this.selecting()) {
      return;
    }

    this.selecting.set(true);
    this.error.set('');

    this.authService
      .selectApplication(application.applicationCode)
      .subscribe({
        next: () => {
          const applicationUrl =
            this.getApplicationUrl(application.applicationCode);

          if (!applicationUrl) {
            this.selecting.set(false);
            this.error.set(
              'No se encontró la URL de la aplicación.'
            );
            return;
          }

          window.location.href = applicationUrl;
        },
        error: err => {
          console.error(
            'Error seleccionando aplicación:',
            err
          );

          this.selecting.set(false);

          this.error.set(
            err?.error?.message ||
            'No se pudo seleccionar la aplicación.'
          );
        }
      });
  }

  logout(): void {
    this.authService.logout().subscribe({
      error: err => {
        console.error('Error durante logout:', err);
      }
    });
  }

  private getApplicationUrl(applicationCode: string): string {
    return this.configService.getApplicationUrl(applicationCode);
  }
}