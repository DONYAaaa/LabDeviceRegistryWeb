import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/home" aria-label="На главную">
        <span class="logo">УУ</span>
      </a>

      <nav class="nav">
        <a routerLink="/home" routerLinkActive="active">Главная</a>
        <a routerLink="/types" routerLinkActive="active">Типы устройств</a>
      </nav>

      <h1 class="title">Установочный учёт</h1>

      <div class="right">
        <button class="icon-circle theme-btn" (click)="theme.toggle()"
                [title]="theme.theme() === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
                aria-label="Сменить тему">
          {{ theme.theme() === 'dark' ? '☀' : '☾' }}
        </button>

        <div class="profile">
          <button class="icon-circle" (click)="menuOpen.set(!menuOpen())" aria-label="Профиль">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.7-8 6v1h16v-1c0-3.3-3.6-6-8-6Z"/>
            </svg>
          </button>
          @if (menuOpen()) {
            <div class="menu" (mouseleave)="menuOpen.set(false)">
              <div class="menu-user">
                <strong>{{ auth.user()?.displayName }}</strong>
                <span class="muted">{{ auth.user()?.login }}</span>
              </div>
              <button class="menu-item" (click)="logout()">Выйти</button>
            </div>
          }
        </div>
      </div>
    </header>

    <main class="content">
      <router-outlet />
    </main>
  `,
  styles: [
    `
      :host { display: block; min-height: 100vh; background: var(--c-bg); }

      .topbar {
        position: sticky;
        top: 0;
        z-index: 20;
        height: var(--header-h);
        display: grid;
        grid-template-columns: auto auto 1fr auto;
        align-items: center;
        gap: 24px;
        padding: 0 22px;
        background: var(--c-surface);
        border-bottom: 1px solid var(--c-border);
        box-shadow: var(--sh-1);
      }

      .brand .logo {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--c-accent);
        color: #fff;
        font-family: var(--font-mono);
        font-weight: 600;
        font-size: 13px;
        letter-spacing: 0.02em;
      }

      .nav { display: flex; gap: 4px; }
      .nav a {
        padding: 7px 14px;
        border-radius: var(--r-pill);
        font-size: 14px;
        font-weight: 500;
        color: var(--c-text-soft);
      }
      .nav a:hover { background: var(--c-surface-2); color: var(--c-text); }
      .nav a.active { background: var(--c-accent-soft); color: var(--c-accent); }

      .title {
        text-align: center;
        font-size: 15px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--c-text);
      }

      .right { justify-self: end; display: flex; align-items: center; gap: 10px; }
      .theme-btn { font-size: 17px; line-height: 1; }
      .profile { position: relative; }

      .menu {
        position: absolute;
        right: 0;
        top: 48px;
        min-width: 200px;
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-md);
        box-shadow: var(--sh-3);
        overflow: hidden;
      }
      .menu-user {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--c-border);
      }
      .menu-user .muted { font-size: 12px; }
      .menu-item {
        width: 100%;
        text-align: left;
        padding: 11px 14px;
        background: none;
        border: 0;
        font-size: 14px;
        color: var(--c-danger);
      }
      .menu-item:hover { background: var(--c-surface-2); }

      .content { padding: 22px; max-width: 1480px; margin: 0 auto; }
    `,
  ],
})
export class MainLayoutComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
