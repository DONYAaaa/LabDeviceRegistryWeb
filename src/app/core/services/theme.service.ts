import { Injectable, signal } from '@angular/core';

export type Theme = 'dark' | 'light';
const KEY = 'uu_theme';

/** Переключение и хранение темы оформления. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(this.restore());

  constructor() {
    this.apply(this.theme());
  }

  toggle(): void {
    this.set(this.theme() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.theme.set(theme);
    this.apply(theme);
    localStorage.setItem(KEY, theme);
  }

  private apply(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private restore(): Theme {
    return (localStorage.getItem(KEY) as Theme) || 'dark';
  }
}
