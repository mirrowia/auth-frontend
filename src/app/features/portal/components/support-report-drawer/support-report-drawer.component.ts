import { Component, OnDestroy, OnInit, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  SupportApplicationOption,
  SupportContext,
  SupportReport,
  SupportReportAttachment,
  SupportReportStatus,
  SupportReportType,
} from '../../../../core/models/support-report.model';
import {
  SUPPORT_IMAGE_TYPES,
  SUPPORT_MAX_IMAGES,
  SUPPORT_MAX_IMAGE_BYTES,
  SUPPORT_MAIL_NOT_CONFIGURED_MESSAGE,
  SUPPORT_MAX_MESSAGE_LENGTH,
  SupportReportService,
} from '../../../../core/services/support-report.service';

type SupportTab = 'new' | 'mine' | 'review';

interface PendingImage {
  file: File;
  url: string;
}

/**
 * Ventana para enviar reportes de problema y consultas/solicitudes,
 * ver los propios y, para ADMIN/SUPERADMIN de AUTH, aprobar o rechazar
 * los pendientes.
 */
@Component({
  selector: 'app-support-report-drawer',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './support-report-drawer.component.html',
})
export class SupportReportDrawerComponent implements OnInit, OnDestroy {
  private readonly supportReportService = inject(SupportReportService);

  readonly closed = output<void>();

  /** Cambia la cantidad de reportes a revisar (para el indicador del portal). */
  readonly reviewCountChange = output<number>();

  readonly maxImages = SUPPORT_MAX_IMAGES;
  readonly maxMessageLength = SUPPORT_MAX_MESSAGE_LENGTH;
  readonly acceptedImages = SUPPORT_IMAGE_TYPES.join(',');

  tab = signal<SupportTab>('new');

  context = signal<SupportContext | null>(null);
  contextError = signal('');

  // Formulario
  type = signal<SupportReportType>('PROBLEMA');
  applicationCode = signal('');
  message = signal('');
  images = signal<PendingImage[]>([]);
  submitting = signal(false);
  formError = signal('');
  successMessage = signal('');

  // Listados
  mine = signal<SupportReport[] | null>(null);
  review = signal<SupportReport[] | null>(null);
  listError = signal('');

  /** Reporte en revisión que tiene abierto el formulario de rechazo. */
  rejectingId = signal<number | null>(null);
  rejectReason = signal('');
  actionId = signal<number | null>(null);

  readonly isReviewer = computed(() => this.context()?.reviewer ?? false);

  /** Sin cuenta de correo no se pueden crear ni enviar reportes. */
  readonly mailConfigured = computed(() => this.context()?.mailConfigured ?? false);

  readonly mailNotConfiguredMessage = SUPPORT_MAIL_NOT_CONFIGURED_MESSAGE;

  readonly canSubmit = computed(
    () =>
      !this.submitting() &&
      this.mailConfigured() &&
      this.applicationCode() !== '' &&
      this.message().trim().length > 0 &&
      this.message().length <= this.maxMessageLength,
  );

  private readonly statusLabels: Record<SupportReportStatus, string> = {
    PENDIENTE: 'Pendiente de aprobación',
    ENVIADO: 'Enviado',
    RECHAZADO: 'Rechazado',
    ERROR_ENVIO: 'Pendiente de envío',
  };

  private readonly statusClasses: Record<SupportReportStatus, string> = {
    PENDIENTE: 'bg-amber-50 text-amber-700 ring-amber-200',
    ENVIADO: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    RECHAZADO: 'bg-red-50 text-red-700 ring-red-200',
    ERROR_ENVIO: 'bg-orange-50 text-orange-700 ring-orange-200',
  };

  ngOnInit(): void {
    this.supportReportService.getContext().subscribe({
      next: context => {
        this.context.set(context);

        if (context.applications.length === 1) {
          this.applicationCode.set(context.applications[0].code);
        }

        if (context.reviewer) {
          this.loadReview();
        }
      },
      error: err => {
        console.error('Error obteniendo datos para reportes:', err);
        this.contextError.set('No se pudo cargar la ventana de reportes. Intentá nuevamente.');
      },
    });
  }

  ngOnDestroy(): void {
    this.images().forEach(image => URL.revokeObjectURL(image.url));
  }

  onClose(): void {
    this.closed.emit();
  }

  selectTab(tab: SupportTab): void {
    this.tab.set(tab);
    this.listError.set('');

    if (tab === 'mine') {
      this.loadMine();
    } else if (tab === 'review') {
      this.loadReview();
    }
  }

  // ============================================================
  // FORMULARIO
  // ============================================================

  getApplicationDisplayName(application: SupportApplicationOption | SupportReport): string {
    const code = 'code' in application ? application.code : application.applicationCode;
    const name = 'name' in application ? application.name : application.applicationName;

    switch (code) {
      case 'AUTH':
        return 'Administración de usuarios';
      case 'PAGO_PROVEEDORES':
        return 'Pago de Proveedores';
      default:
        return name;
    }
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addImages(Array.from(input.files ?? []));
    // Permite volver a elegir el mismo archivo
    input.value = '';
  }

  /** Pegar una imagen en el mensaje la adjunta automáticamente. */
  onPaste(event: ClipboardEvent): void {
    const items = Array.from(event.clipboardData?.items ?? []);
    const files = items
      .filter(item => item.kind === 'file' && item.type.startsWith('image/'))
      .map(item => item.getAsFile())
      .filter((file): file is File => file !== null);

    if (files.length === 0) {
      return;
    }

    // Si además hay texto (p. ej. copiado de un documento), se pega el texto igual
    if (!event.clipboardData?.types.includes('text/plain')) {
      event.preventDefault();
    }

    this.addImages(
      files.map((file, index) => {
        const extension = file.type.split('/')[1] === 'jpeg' ? 'jpg' : file.type.split('/')[1];
        const name = `captura-${this.timestamp()}${files.length > 1 ? '-' + (index + 1) : ''}.${extension}`;
        return new File([file], name, { type: file.type });
      }),
    );
  }

  removeImage(index: number): void {
    const image = this.images()[index];
    URL.revokeObjectURL(image.url);
    this.images.update(images => images.filter((_, i) => i !== index));
  }

  private addImages(files: File[]): void {
    this.formError.set('');

    const accepted: PendingImage[] = [];

    for (const file of files) {
      if (!SUPPORT_IMAGE_TYPES.includes(file.type)) {
        this.formError.set(`"${file.name}" no es una imagen PNG, JPG, WEBP o GIF.`);
        continue;
      }

      if (file.size > SUPPORT_MAX_IMAGE_BYTES) {
        this.formError.set(`"${file.name}" supera los 5 MB.`);
        continue;
      }

      if (this.images().length + accepted.length >= this.maxImages) {
        this.formError.set(`Se pueden adjuntar hasta ${this.maxImages} imágenes.`);
        break;
      }

      accepted.push({ file, url: URL.createObjectURL(file) });
    }

    if (accepted.length > 0) {
      this.images.update(images => [...images, ...accepted]);
    }
  }

  submit(): void {
    if (!this.canSubmit()) {
      return;
    }

    this.submitting.set(true);
    this.formError.set('');
    this.successMessage.set('');

    this.supportReportService
      .create({
        applicationCode: this.applicationCode(),
        type: this.type(),
        message: this.message().trim(),
        images: this.images().map(image => image.file),
      })
      .subscribe({
        next: report => {
          this.submitting.set(false);
          this.resetForm();
          this.successMessage.set(this.createdMessage(report));
          this.mine.set(null);

          if (this.isReviewer() && report.status === 'ERROR_ENVIO') {
            this.loadReview();
          }
        },
        error: err => {
          this.submitting.set(false);
          this.formError.set(this.errorMessage(err, 'No se pudo crear el reporte.'));
        },
      });
  }

  private createdMessage(report: SupportReport): string {
    switch (report.status) {
      case 'ENVIADO':
        return `Reporte #${report.id} enviado.`;
      case 'ERROR_ENVIO':
        return `El reporte #${report.id} se guardó, pero no se pudo enviar: ${report.sendError ?? 'error desconocido'}. Podés reintentarlo desde "Por revisar".`;
      default:
        return `Reporte #${report.id} creado. Queda pendiente hasta que un administrador lo apruebe.`;
    }
  }

  private resetForm(): void {
    this.images().forEach(image => URL.revokeObjectURL(image.url));
    this.images.set([]);
    this.message.set('');
    this.type.set('PROBLEMA');

    const applications = this.context()?.applications ?? [];
    this.applicationCode.set(applications.length === 1 ? applications[0].code : '');
  }

  // ============================================================
  // LISTADOS
  // ============================================================

  private loadMine(): void {
    this.supportReportService.getMine().subscribe({
      next: reports => this.mine.set(reports),
      error: err => {
        this.mine.set([]);
        this.listError.set(this.errorMessage(err, 'No se pudieron obtener tus reportes.'));
      },
    });
  }

  private loadReview(): void {
    this.supportReportService.getForReview().subscribe({
      next: reports => {
        this.review.set(reports);
        this.reviewCountChange.emit(reports.length);
      },
      error: err => {
        this.review.set([]);
        this.listError.set(this.errorMessage(err, 'No se pudieron obtener los reportes a revisar.'));
      },
    });
  }

  approve(report: SupportReport): void {
    if (!this.mailConfigured()) {
      return;
    }

    this.actionId.set(report.id);
    this.listError.set('');

    this.supportReportService.approve(report.id).subscribe({
      next: updated => {
        this.actionId.set(null);

        if (updated.status === 'ERROR_ENVIO') {
          this.replaceInReview(updated);
          this.listError.set(
            `No se pudo enviar el reporte #${updated.id}: ${updated.sendError ?? 'error desconocido'}.`,
          );
        } else {
          this.removeFromReview(updated.id);
        }
      },
      error: err => {
        this.actionId.set(null);
        this.listError.set(this.errorMessage(err, 'No se pudo aprobar el reporte.'));
      },
    });
  }

  startReject(report: SupportReport): void {
    this.rejectingId.set(report.id);
    this.rejectReason.set('');
  }

  cancelReject(): void {
    this.rejectingId.set(null);
    this.rejectReason.set('');
  }

  confirmReject(report: SupportReport): void {
    this.actionId.set(report.id);
    this.listError.set('');

    this.supportReportService.reject(report.id, this.rejectReason()).subscribe({
      next: updated => {
        this.actionId.set(null);
        this.cancelReject();
        this.removeFromReview(updated.id);
      },
      error: err => {
        this.actionId.set(null);
        this.listError.set(this.errorMessage(err, 'No se pudo rechazar el reporte.'));
      },
    });
  }

  private replaceInReview(report: SupportReport): void {
    this.review.update(reports =>
      (reports ?? []).map(current => (current.id === report.id ? report : current)),
    );
  }

  private removeFromReview(id: number): void {
    this.review.update(reports => (reports ?? []).filter(report => report.id !== id));
    this.reviewCountChange.emit(this.review()?.length ?? 0);
    this.mine.set(null);
  }

  // ============================================================
  // ADJUNTOS
  // ============================================================

  /** Abre una imagen en otra pestaña o descarga los logs. */
  openAttachment(report: SupportReport, attachment: SupportReportAttachment): void {
    this.listError.set('');

    this.supportReportService.getAttachment(report.id, attachment.id).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);

        if (attachment.kind === 'IMAGEN') {
          window.open(url, '_blank', 'noopener');
        } else {
          const link = document.createElement('a');
          link.href = url;
          link.download = attachment.fileName;
          link.click();
        }

        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: err => {
        this.listError.set(this.errorMessage(err, 'No se pudo abrir el adjunto.'));
      },
    });
  }

  visibleAttachments(report: SupportReport, includeLogs: boolean): SupportReportAttachment[] {
    return report.attachments.filter(attachment => includeLogs || attachment.kind === 'IMAGEN');
  }

  hasLogs(report: SupportReport): boolean {
    return report.attachments.some(attachment => attachment.kind === 'LOG');
  }

  // ============================================================
  // FORMATO
  // ============================================================

  statusLabel(status: SupportReportStatus): string {
    return this.statusLabels[status];
  }

  statusClass(status: SupportReportStatus): string {
    return this.statusClasses[status];
  }

  typeLabel(type: SupportReportType): string {
    return type === 'PROBLEMA' ? 'Reporte de problema' : 'Consulta o solicitud';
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

  formatSize(bytes: number): string {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  private timestamp(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');

    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  }

  private errorMessage(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const message = (err.error as { message?: string } | null)?.message;

      if (message) {
        return message;
      }

      if (err.status === 413) {
        return 'Los adjuntos superan el tamaño permitido.';
      }
    }

    return fallback;
  }
}
