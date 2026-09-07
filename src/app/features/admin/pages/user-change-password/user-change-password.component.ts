import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-user-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-change-password.component.html'
})
export class UserChangePasswordComponent implements OnInit {
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private cdr = inject(ChangeDetectorRef);

  userId: number | null = null;
  newPassword = '';
  confirmPassword = '';

  loading = false;
  error: string | null = null;
  successMessage: string | null = null;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.userId = Number(idParam);
    }
  }

  onSubmit(): void {
    this.error = null;
    this.successMessage = null;

    if (!this.userId) {
      this.error = 'No se encontró un ID de usuario válido.';
      return;
    }

    if (this.newPassword.length < 6) {
      this.error = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    this.loading = true;

    this.userService.changePassword(this.userId, this.newPassword).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = '¡Contraseña actualizada con éxito!';
        this.cdr.detectChanges();

        setTimeout(() => {
          this.router.navigate(['/admin/users/edit', this.userId]);
        }, 1200);
      },
      error: (err) => {
        console.error('Error al cambiar contraseña:', err);
        this.error = err?.error?.message || 'Ocurrió un error al intentar actualizar la contraseña.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    this.location.back();
  }
}