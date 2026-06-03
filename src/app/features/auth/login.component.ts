import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  template: `
    <div class="screen">
      <form class="card" [formGroup]="form" (ngSubmit)="submit()">
        <h1 class="card-title">Вход</h1>

        <div class="field">
          <label for="login">Логин</label>
          <input id="login" class="input" type="text" formControlName="login"
                 placeholder="examle_login" autocomplete="username" />
        </div>

        <div class="field">
          <label for="password">Пароль</label>
          <div class="pwd">
            <input id="password" class="input" [type]="showPwd() ? 'text' : 'password'"
                   formControlName="password" autocomplete="current-password" />
            <button type="button" class="pwd-toggle" (click)="showPwd.set(!showPwd())"
                    [attr.aria-label]="showPwd() ? 'Скрыть пароль' : 'Показать пароль'">
              {{ showPwd() ? '🙈' : '👁' }}
            </button>
          </div>
        </div>

        @if (error()) {
          <p class="error">{{ error() }}</p>
        }

        <button type="submit" class="btn btn-primary submit" [disabled]="loading()">
          {{ loading() ? 'Вход…' : 'Войти' }}
        </button>
      </form>
    </div>
  `,
  styles: [
    `
      .screen {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background:
          radial-gradient(1200px 600px at 70% -10%, rgba(45, 108, 223, 0.10), transparent 60%),
          var(--c-bg);
      }
      .card {
        width: 100%;
        max-width: 380px;
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: 34px 30px;
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--sh-3);
      }
      .card-title {
        text-align: center;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        font-size: 18px;
        margin-bottom: 6px;
      }
      .pwd { position: relative; }
      .pwd .input { padding-right: 44px; }
      .pwd-toggle {
        position: absolute;
        right: 8px; top: 50%;
        transform: translateY(-50%);
        background: none; border: 0;
        font-size: 16px; line-height: 1;
        padding: 6px;
      }
      .submit { margin-top: 6px; }
      .error { color: var(--c-danger); font-size: 13px; margin: -4px 0 0; }
    `,
  ],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPwd = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    login: ['', Validators.required],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Введите логин и пароль');
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/home';
        this.router.navigateByUrl(returnUrl);
      },
      error: (e: { message?: string }) => {
        this.error.set(e?.message ?? 'Не удалось войти');
        this.loading.set(false);
      },
    });
  }
}
