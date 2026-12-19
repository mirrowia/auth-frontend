import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AdminNavComponent } from '../../../components/admin-nav/admin-nav.component';
import { MailConfig } from '../../../../../core/models/mail-config.model';
import { MailConfigService } from '../../../../../core/services/mail-config.service';

/**
 * Cuenta SMTP que envía los reportes del portal y la recuperación de
 * contraseña (tabla mail_config).
 * La contraseña nunca se muestra: vacía, se conserva la guardada.
 */
@Component({
  selector: 'app-mail-config-page',
  standalone: true,
  imports: [FormsModule, AdminNavComponent],
  templateUrl: './mail-config-page.component.html',
})
export class MailConfigPageComponent implements OnInit {
  private readonly mailConfigService = inject(MailConfigService);
  private readonly router = inject(Router);

  loading = signal(true);
  loadError = signal('');

  current = signal<MailConfig | null>(null);

  host = signal('');
  port = signal<number | null>(465);
  username = signal('');
  password = signal('');
  showPassword = signal(false);

  saving = signal(false);
  testing = signal(false);
  error = signal('');
  success = signal('');

  readonly configured = computed(() => this.current()?.configured ?? false);

  readonly canSave = computed(() => {
    const port = this.port();

    return (
      !this.saving() &&
      this.host().trim() !== '' &&
      this.username().trim() !== '' &&
      port !== null &&
      Number.isInteger(port) &&
      port >= 1 &&
      port <= 65535 &&
      (this.configured() || this.password() !== '')
    );
  });

  ngOnInit(): void {
    this.mailConfigService.get().subscribe({
      next: config => {
        this.applyConfig(config);
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        this.loadError.set(this.errorMessage(err, 'No se pudo obtener la configuración de correo.'));
      },
    });
  }

  save(): void {
    if (!this.canSave()) {
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    this.mailConfigService
      .save({
        host: this.host().trim(),
        port: this.port()!,
        username: this.username().trim(),
        password: this.password(),
      })
      .subscribe({
        next: config => {
          this.saving.set(false);
          this.applyConfig(config);
          this.success.set('Configuración guardada.');
        },
        error: err => {
          this.saving.set(false);
          this.error.set(this.errorMessage(err, 'No se pudo guardar la configuración.'));
        },
      });
  }

  sendTest(): void {
    this.testing.set(true);
    this.error.set('');
    this.success.set('');

    this.mailConfigService.sendTest().subscribe({
      next: result => {
        this.testing.set(false);
        this.success.set(`Correo de prueba enviado a ${result.sentTo}.`);
      },
      error: err => {
        this.testing.set(false);
        this.error.set(this.errorMessage(err, 'No se pudo enviar el correo de prueba.'));
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/portal/applications']);
  }

  formatDateTime(value: string | null): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString('es-AR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
  }

  private applyConfig(config: MailConfig): void {
    this.current.set(config);
    this.password.set('');
    this.showPassword.set(false);

    if (config.configured) {
      this.host.set(config.host ?? '');
      this.port.set(config.port);
      this.username.set(config.username ?? '');
    }
  }

  private errorMessage(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { message?: string; errors?: Record<string, string> } | null;

      if (body?.message) {
        return body.message;
      }

      const firstError = body?.errors ? Object.values(body.errors)[0] : null;

      if (firstError) {
        return firstError;
      }
    }

    return fallback;
  }
}
