import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../../../../core/models/user.model';

export interface ChangePasswordEvent {
  userId: number;
  newPassword: string;
}

@Component({
  selector: 'app-user-password-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-password-drawer.component.html'
})
export class UserPasswordDrawerComponent {
  user = input.required<User>();

  close = output<void>();
  save = output<ChangePasswordEvent>();

  newPassword = signal('');
  confirmPassword = signal('');
  error = signal('');

  submit(): void {
    this.error.set('');

    const password = this.newPassword();
    const confirmation = this.confirmPassword();

    if (!password || !confirmation) {
      this.error.set('Completá ambos campos.');
      return;
    }

    if (password.length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmation) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.save.emit({
      userId: this.user().id,
      newPassword: password
    });
  }

  onClose(): void {
    this.close.emit();
  }
}