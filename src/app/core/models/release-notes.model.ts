export type ReleaseChangeType = 'nuevo' | 'mejora' | 'correccion';

export interface ReleaseChange {
  tipo: ReleaseChangeType;
  texto: string;
}

export interface ReleaseVersion {
  version: string;
  fecha: string;
  cambios: ReleaseChange[];
}

/** Contenido de release-notes.json publicado por cada frontend. */
export interface ReleaseNotes {
  aplicacion: string;
  versiones: ReleaseVersion[];
}

export interface ReleaseSeen {
  applicationCode: string;
  lastSeenVersion: string;
  seenAt: string;
}

/** Novedades de una aplicación para el usuario actual. */
export interface ApplicationReleaseUpdates {
  applicationCode: string;
  latestVersion: string;
  /** Versiones con cambios visibles (más nueva primero). */
  versions: ReleaseVersion[];
  /** Versiones posteriores a la última vista por el usuario. */
  newVersions: Set<string>;
  newCount: number;
}
