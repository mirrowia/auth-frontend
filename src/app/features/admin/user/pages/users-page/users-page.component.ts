import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UserTableComponent } from '../../components/user-table/user-table.component';
import { UserFormDrawerComponent, UserFormSaveEvent } from '../../components/user-form-drawer/user-form-drawer.component';
import { RegisterRequest } from '../../../../../core/models/auth.model';
import { User, UserUpdateRequest } from '../../../../../core/models/user.model';
import { UserService } from '../../../../../core/services/user.service';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from '../../../../../core/services/auth.service';
import { UserPasswordDrawerComponent, ChangePasswordEvent } from '../../components/user-password-drawer/user-password-drawer.component';
import { AdminNavComponent } from '../../../components/admin-nav/admin-nav.component';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UserTableComponent,
    UserFormDrawerComponent,
    UserPasswordDrawerComponent,
    AdminNavComponent
],
  templateUrl: './users-page.component.html'
})
export class UsersPageComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  drawerOpen = signal(false);
  editingUser = signal<User | null>(null);
  saving = signal(false);
  currentUserId = signal<number | string | null>(null);
  passwordDrawerOpen = signal(false);
  passwordUser = signal<User | null>(null);

  currentUsername = computed(() =>
    this.authService.getUsername()
  );

  filteredUsers = computed(() => {
    const search = this.search().trim().toLowerCase();
    const status = this.statusFilter();

    return this.users().filter(user => {
      const matchesSearch =
        !search ||
        user.username.toLowerCase().includes(search) ||
        user.name.toLowerCase().includes(search) ||
        user.lastName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);

      const matchesStatus =
        status === 'ALL' ||
        (status === 'ACTIVE' && user.enabled) ||
        (status === 'INACTIVE' && !user.enabled);

      return matchesSearch && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.error.set('');

    this.userService
      .getUsuarios()
      .subscribe({
        next: users => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: err => {
          console.error('Error obteniendo usuarios:', err);
          this.loading.set(false);
          this.error.set(
            err?.error?.message || 'No se pudieron obtener los usuarios.'
          );
        }
      });
  }

  newUser(): void {
    this.editingUser.set(null);
    this.error.set('');
    this.drawerOpen.set(true);
  }

  editUser(user: User): void {
    this.editingUser.set(user);
    this.error.set('');
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
    this.editingUser.set(null);
    this.saving.set(false);
    this.loadUsers();
  }

  saveUser(event: UserFormSaveEvent): void {
    this.saving.set(true);
    this.error.set('');

    if (event.mode === 'create') {
      const request = event.data as RegisterRequest;

      this.userService.createUsuario(request).pipe(
        switchMap(user =>
          this.userService.updateUserApplications(
            user.id,
            event.applications
          )
        )
      ).subscribe({
        next: () => {
          this.closeDrawer();
          this.loadUsers();
        },
        error: err => {
          console.error('Error creando usuario o actualizando accesos:', err);
          this.saving.set(false);
          this.error.set(
            err?.error?.message ||
            'No se pudo completar la creación del usuario.'
          );
        }
      });

      return;
    }

    const request = event.data as UserUpdateRequest;
    const userId = event.id!;

    this.userService.updateUser(userId, request).pipe(
      switchMap(() =>
        this.userService.updateUserApplications(
          userId,
          event.applications
        )
      )
    ).subscribe({
      next: () => {
        this.closeDrawer();
        this.loadUsers();
      },
      error: err => {
        console.error('Error actualizando usuario o accesos:', err);
        this.saving.set(false);
        this.error.set(
          err?.error?.message ||
          'No se pudieron actualizar los datos del usuario.'
        );
      }
    });
  }

  toggleUser(user: User): void {
    const request: UserUpdateRequest = {
      name: user.name,
      lastName: user.lastName,
      email: user.email,
      username: user.username,
      enabled: !user.enabled
    };

    this.userService
      .updateUser(user.id, request)
      .subscribe({
        next: () => {
          this.loadUsers();
        },
        error: err => {
          console.error('Error modificando estado:', err);
          this.error.set(
            err?.error?.message || 'No se pudo modificar el estado del usuario.'
          );
        }
      });
  }

  changeUserPassword(user: User): void {
    this.passwordUser.set(user);
    this.passwordDrawerOpen.set(true);
  }

  saveUserPassword(event: ChangePasswordEvent): void {
    this.error.set('');

    this.authService.changeUserPassword(
      event.userId,
      event.newPassword
    ).subscribe({
      next: response => {
        this.closePasswordDrawer();
      },
      error: err => {
        console.error('Error cambiando la contraseña:', err);

        this.error.set(
          err?.error?.message ||
          'No se pudo actualizar la contraseña del usuario.'
        );
      }
    });
  }

  closePasswordDrawer(): void {
    this.passwordDrawerOpen.set(false);
    this.passwordUser.set(null);
  }

  goBack(): void {
    this.router.navigate(['/portal/applications']);
  }
}