import { Component, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RegisterRequest } from '../../../../../core/models/auth.model';
import { Application } from '../../../../../core/models/application.model';
import { Role } from '../../../../../core/models/role.model';
import { UserApplicationAccessRequest, UserApplicationRole } from '../../../../../core/models/user-application-role.model';
import { UserUpdateRequest, User } from '../../../../../core/models/user.model';
import { UserService } from '../../../../../core/services/user.service';

export interface UserFormSaveEvent {
  mode: 'create' | 'edit';
  data: RegisterRequest | UserUpdateRequest;
  id?: number;
  applications: UserApplicationAccessRequest[];
}

@Component({
  selector: 'app-user-form-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-form-drawer.component.html'
})
export class UserFormDrawerComponent implements OnInit {

  private readonly userService = inject(UserService);

  user = input<User | null>(null);

  close = output<void>();
  save = output<UserFormSaveEvent>();

  name = signal('');
  lastName = signal('');
  email = signal('');
  username = signal('');
  password = signal('');
  enabled = signal(true);

  applications = signal<Application[]>([]);
  roles = signal<Role[]>([]);
  selectedApplications = signal<Map<number, number>>(new Map());

  loadingApplications = signal(false);
  loadingRoles = signal(false);
  loadingUserApplications = signal(false);

  constructor() {
    effect(() => {
      const user = this.user();

      if (user) {
        this.name.set(user.name);
        this.lastName.set(user.lastName);
        this.email.set(user.email);
        this.username.set(user.username);
        this.password.set('');
        this.enabled.set(user.enabled);
        this.selectedApplications.set(new Map());

        this.loadUserApplications(user.id);
      } else {
        this.name.set('');
        this.lastName.set('');
        this.email.set('');
        this.username.set('');
        this.password.set('');
        this.enabled.set(true);
        this.selectedApplications.set(new Map());
      }
    });
  }

  ngOnInit(): void {
    this.loadApplications();
    this.loadRoles();
  }

  get editing(): boolean {
    return this.user() !== null;
  }

  hasApplication(applicationId: number): boolean {
    return this.selectedApplications().has(applicationId);
  }

  getRoleId(applicationId: number): number | null {
    return this.selectedApplications().get(applicationId) ?? null;
  }

  toggleApplication(applicationId: number): void {
    const selected = new Map(this.selectedApplications());

    if (selected.has(applicationId)) {
      selected.delete(applicationId);
    } else {
      const firstRoleId = this.roles()[0]?.id;

      if (firstRoleId === undefined) {
        return;
      }

      selected.set(applicationId, firstRoleId);
    }

    this.selectedApplications.set(selected);
  }

  changeRole(applicationId: number, event: Event): void {
    const roleId = Number(
      (event.target as HTMLSelectElement).value
    );

    const selected = new Map(this.selectedApplications());

    selected.set(applicationId, roleId);

    this.selectedApplications.set(selected);
  }

  private loadApplications(): void {
    this.loadingApplications.set(true);

    this.userService.getApplications().subscribe({
      next: applications => {
        this.applications.set(applications);
        this.loadingApplications.set(false);
      },
      error: error => {
        console.error('Error obteniendo aplicaciones:', error);
        this.loadingApplications.set(false);
      }
    });
  }

  private loadRoles(): void {
    this.loadingRoles.set(true);

    this.userService.getRoles().subscribe({
      next: roles => {
        this.roles.set(roles);
        this.loadingRoles.set(false);
      },
      error: error => {
        console.error('Error obteniendo roles:', error);
        this.loadingRoles.set(false);
      }
    });
  }

  private loadUserApplications(userId: number): void {
    this.loadingUserApplications.set(true);

    this.userService.getUserApplications(userId).subscribe({
      next: accesses => {
        const selected = new Map<number, number>();

        for (const access of accesses) {
          selected.set(
            access.applicationId,
            access.roleId
          );
        }

        this.selectedApplications.set(selected);
        this.loadingUserApplications.set(false);
      },
      error: error => {
        console.error('Error obteniendo accesos del usuario:', error);
        this.loadingUserApplications.set(false);
      }
    });
  }

  submit(): void {
    const name = this.name().trim();
    const lastName = this.lastName().trim();
    const email = this.email().trim();
    const username = this.username().trim();

    if (!name || !lastName || !email || !username) {
      return;
    }

    const applications: UserApplicationAccessRequest[] =
      Array.from(this.selectedApplications())
        .map(([applicationId, roleId]) => ({
          applicationId,
          roleId
        }));

    if (this.editing) {
      const request: UserUpdateRequest = {
        name,
        lastName,
        email,
        username,
        enabled: this.enabled()
      };

      this.save.emit({
        mode: 'edit',
        data: request,
        id: this.user()!.id,
        applications
      });

      return;
    }

    const password = this.password();

    if (!password) {
      return;
    }

    const request: RegisterRequest = {
      name,
      lastName,
      email,
      username,
      password
    };

    this.save.emit({
      mode: 'create',
      data: request,
      applications
    });
  }

  onClose(): void {
    this.close.emit();
  }
}