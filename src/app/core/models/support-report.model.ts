export type SupportReportType = 'PROBLEMA' | 'CONSULTA';

export type SupportReportStatus = 'PENDIENTE' | 'ENVIADO' | 'RECHAZADO' | 'ERROR_ENVIO';

export type SupportAttachmentKind = 'IMAGEN' | 'LOG';

export interface SupportApplicationOption {
  code: string;
  name: string;
}

/** Datos para la ventana de reportes (GET /support-reports/context). */
export interface SupportContext {
  /** ADMIN o SUPERADMIN en AUTH: envía sin aprobación y revisa los de otros. */
  reviewer: boolean;
  /** Hay una cuenta de correo configurada; sin ella no se pueden crear ni enviar reportes. */
  mailConfigured: boolean;
  applications: SupportApplicationOption[];
}

export interface SupportReportAttachment {
  id: number;
  kind: SupportAttachmentKind;
  fileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface SupportReport {
  id: number;
  applicationCode: string;
  applicationName: string;
  type: SupportReportType;
  message: string;
  status: SupportReportStatus;
  createdAt: string;
  username: string;
  userFullName: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  sentAt: string | null;
  sendError: string | null;
  logsError: string | null;
  attachments: SupportReportAttachment[];
}

export interface NewSupportReport {
  applicationCode: string;
  type: SupportReportType;
  message: string;
  images: File[];
}
