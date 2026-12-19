import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Menú de la administración (solo SUPERADMIN de AUTH). */
@Component({
  selector: 'app-admin-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="mb-6 flex gap-1 border-b border-(--color-border)" aria-label="Administración">
      @for (item of items; track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="border-(--color-primary)! text-(--color-primary)!"
          ariaCurrentWhenActive="page"
          class="-mb-px border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-(--color-text-muted) transition-colors hover:text-(--color-text)"
        >
          {{ item.label }}
        </a>
      }
    </nav>
  `,
})
export class AdminNavComponent {
  readonly items = [
    { path: '/admin/users', label: 'Usuarios' },
    { path: '/admin/mail-config', label: 'Correo de reportes' },
  ];
}
