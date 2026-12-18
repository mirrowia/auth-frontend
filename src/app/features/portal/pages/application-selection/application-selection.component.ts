import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { UserApplicationRole } from '../../../../core/models/user-application-role.model';
import { ConfigService } from '../../../../core/services/config.service';
import { ReleaseNotesService } from '../../../../core/services/release-notes.service';
import { ApplicationReleaseUpdates } from '../../../../core/models/release-notes.model';
import { ReleaseNotesDrawerComponent } from '../../components/release-notes-drawer/release-notes-drawer.component';

@Component({
  selector: 'app-application-selection',
  standalone: true,
  imports: [CommonModule, ReleaseNotesDrawerComponent],
  templateUrl: './application-selection.component.html'
})
export class ApplicationSelectionComponent implements OnInit {
  private readonly configService = inject(ConfigService);
  private readonly authService = inject(AuthService);
  private readonly releaseNotesService = inject(ReleaseNotesService);
  private readonly router = inject(Router);

  applications = signal<UserApplicationRole[]>([]);
  loading = signal(true);
  error = signal('');

  /** Novedades por código de aplicación. */
  releaseUpdates = signal<Record<string, ApplicationReleaseUpdates>>({});

  /** Aplicación cuyas novedades se están mostrando. */
  releaseNotesApplication = signal<UserApplicationRole | null>(null);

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
          application.roleName === 'SUPERADMIN'
        );

        this.applications.set(applications);
        this.loading.set(false);
        this.loadReleaseUpdates(applications);

      },
      error: err => {
        console.error('Error obteniendo aplicaciones:', err);
        this.loading.set(false);
        this.error.set('No se pudieron obtener las aplicaciones disponibles.');
      }
    });
  }

  /**
   * Las novedades no bloquean el portal: si no se pueden leer,
   * simplemente no se muestra el punto rojo.
   */
  private loadReleaseUpdates(applications: UserApplicationRole[]): void {
    if (applications.length === 0) {
      return;
    }

    forkJoin({
      seen: this.releaseNotesService.getSeen(),
      notes: forkJoin(
        applications.map(application =>
          this.releaseNotesService.getNotes(application.applicationCode)
        )
      )
    }).subscribe(({ seen, notes }) => {
      const updates: Record<string, ApplicationReleaseUpdates> = {};

      applications.forEach((application, index) => {
        const applicationNotes = notes[index];

        if (!applicationNotes) {
          return;
        }

        const lastSeen = seen.find(item =>
          item.applicationCode === application.applicationCode
        );

        updates[application.applicationCode] =
          this.releaseNotesService.buildUpdates(
            application.applicationCode,
            applicationNotes,
            lastSeen?.lastSeenVersion ?? null
          );
      });

      this.releaseUpdates.set(updates);
    });
  }

  newReleaseCount(application: UserApplicationRole): number {
    return this.releaseUpdates()[application.applicationCode]?.newCount ?? 0;
  }

  openReleaseNotes(application: UserApplicationRole, event: Event): void {
    event.stopPropagation();
    this.releaseNotesApplication.set(application);
  }

  closeReleaseNotes(): void {
    const application = this.releaseNotesApplication();
    this.releaseNotesApplication.set(null);

    if (!application) {
      return;
    }

    const updates = this.releaseUpdates()[application.applicationCode];

    if (!updates || updates.newVersions.size === 0) {
      return;
    }

    // Se oculta el punto rojo enseguida y se registra en el backend
    this.releaseUpdates.update(current => ({
      ...current,
      [application.applicationCode]: {
        ...updates,
        newVersions: new Set<string>(),
        newCount: 0
      }
    }));

    this.releaseNotesService
      .markSeen(application.applicationCode, updates.latestVersion)
      .subscribe({
        error: err => {
          console.error('Error registrando novedades vistas:', err);
        }
      });
  }

  getApplicationDisplayName(application: UserApplicationRole): string {
    switch (application.applicationCode) {
      case 'AUTH':
        return 'Administración de usuarios';
      case 'PAGO_PROVEEDORES':
        return 'Pago de Proveedores';
      default:
        return application.applicationName;
    }
  }

  selectApplication(application: UserApplicationRole): void {
  this.error.set('');

  this.authService
    .selectApplication(application.applicationCode)
    .subscribe({
      next: () => {
        const applicationUrl =
          this.getApplicationUrl(application.applicationCode);

        if (!applicationUrl) {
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
