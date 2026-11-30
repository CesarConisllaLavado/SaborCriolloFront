import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly slowConnection = signal(false);
  readonly errorMsg = signal<string | null>(null);
  private slowTimer: ReturnType<typeof setTimeout> | null = null;

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.slowConnection.set(false);
    this.errorMsg.set(null);
    this.clearSlowTimer();
    this.slowTimer = setTimeout(() => {
      if (this.loading()) {
        this.slowConnection.set(true);
      }
    }, 5000);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: (user) => {
        this.clearSlowTimer();
        this.loading.set(false);
        this.slowConnection.set(false);
        this.toast.success(`Bienvenido, ${user.nombreCompleto}`);
        this.router.navigateByUrl(this.auth.defaultRouteForRole(user.rol));
      },
      error: (err: NormalizedHttpError) => {
        this.clearSlowTimer();
        this.loading.set(false);
        this.slowConnection.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  private clearSlowTimer(): void {
    if (this.slowTimer) {
      clearTimeout(this.slowTimer);
      this.slowTimer = null;
    }
  }
}
