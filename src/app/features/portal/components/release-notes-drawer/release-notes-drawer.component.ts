import { Component, input, output } from '@angular/core';
import {
  ApplicationReleaseUpdates,
  ReleaseChangeType,
} from '../../../../core/models/release-notes.model';

@Component({
  selector: 'app-release-notes-drawer',
  standalone: true,
  templateUrl: './release-notes-drawer.component.html',
})
export class ReleaseNotesDrawerComponent {
  readonly applicationName = input.required<string>();
  readonly updates = input.required<ApplicationReleaseUpdates>();

  readonly closed = output<void>();

  private readonly typeLabels: Record<ReleaseChangeType, string> = {
    nuevo: 'Nuevo',
    mejora: 'Mejora',
    correccion: 'Corrección',
  };

  private readonly typeClasses: Record<ReleaseChangeType, string> = {
    nuevo: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    mejora: 'bg-sky-50 text-sky-700 ring-sky-200',
    correccion: 'bg-amber-50 text-amber-700 ring-amber-200',
  };

  typeLabel(type: ReleaseChangeType): string {
    return this.typeLabels[type] ?? type;
  }

  typeClass(type: ReleaseChangeType): string {
    return this.typeClasses[type] ?? 'bg-gray-50 text-gray-700 ring-gray-200';
  }

  /** AAAA-MM-DD → DD/MM/AAAA */
  formatDate(date: string): string {
    const [year, month, day] = date.split('-');
    return year && month && day ? `${day}/${month}/${year}` : date;
  }

  onClose(): void {
    this.closed.emit();
  }
}
