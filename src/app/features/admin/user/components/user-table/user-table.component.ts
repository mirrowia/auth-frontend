import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../../../core/models/user.model';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-table.component.html'
})
export class UserTableComponent {
  users = input<User[]>([]);

  edit = output<User>();
  toggleStatus = output<User>();
  changePassword = output<User>();
  currentUsername = input<string | null>(null);

  formatLastLogin(lastLogin: string | null): string {
    if (!lastLogin) {
      return 'Nunca';
    }

    return new Intl.DateTimeFormat('es-AR', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(new Date(lastLogin));
  }
}