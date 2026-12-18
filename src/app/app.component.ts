import { Component, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

import { BrandService } from './core/services/brand.service';
import { ReleaseNotesService } from './core/services/release-notes.service';
import { ApplicationReleaseUpdates } from './core/models/release-notes.model';
import { APP_VERSION } from './core/app-version';
import { ReleaseNotesDrawerComponent } from './features/portal/components/release-notes-drawer/release-notes-drawer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ReleaseNotesDrawerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly titleService = inject(Title);
  private readonly brandService = inject(BrandService);
  private readonly releaseNotesService = inject(ReleaseNotesService);

  readonly version = APP_VERSION;

  /** Historial de novedades abierto desde la versión del pie (solo lectura). */
  readonly releaseHistory = signal<ApplicationReleaseUpdates | null>(null);

  constructor() {
    this.titleService.setTitle(this.brandService.brand().title);
  }

  /**
   * Abre el historial de novedades de Auth. No registra nada como visto:
   * eso lo hace el punto del portal.
   */
  openReleaseHistory(): void {
    this.releaseNotesService.getNotes('AUTH').subscribe(notes => {
      if (!notes) {
        return;
      }

      const updates = this.releaseNotesService.buildUpdates('AUTH', notes, null);

      this.releaseHistory.set({ ...updates, newVersions: new Set<string>(), newCount: 0 });
    });
  }

  closeReleaseHistory(): void {
    this.releaseHistory.set(null);
  }
}
