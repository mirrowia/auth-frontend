/** Cuenta SMTP que envía los reportes (sin la contraseña). */
export interface MailConfig {
  configured: boolean;
  host: string | null;
  port: number | null;
  username: string | null;
  updatedAt: string | null;
}

export interface MailConfigRequest {
  host: string;
  port: number;
  username: string;
  /** Vacía: se conserva la contraseña guardada. */
  password: string;
}

export interface MailConfigTestResult {
  sentTo: string;
}
