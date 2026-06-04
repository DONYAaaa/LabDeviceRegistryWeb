import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DeviceType, DeviceTypePayload } from '../../core/models';
import { DeviceTypeScope, DeviceTypeService } from '../../core/services/device-type.service';
import { DeviceTypeFormComponent } from './device-type-form.component';

@Component({
  selector: 'app-device-types',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DeviceTypeFormComponent],
  template: `
    <div class="toolbar">
      <div class="search">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" />
        </svg>
        <input class="search-input" placeholder="Поиск типа…"
               [value]="search()" (input)="onSearch($event)" />
      </div>

      <h2 class="toolbar-title">Тип устройства</h2>

      <div class="tabs">
        <button [class.active]="scope() === 'all'" (click)="setScope('all')">Все устройства</button>
        <button [class.active]="scope() === 'mine'" (click)="setScope('mine')">Мои</button>
      </div>
    </div>

    @if (loading()) {
      <p class="hint">Загрузка…</p>
    } @else if (types().length === 0) {
      <p class="hint">Ничего не найдено.</p>
    } @else {
      <div class="grid">
        @for (t of types(); track t.id) {
          <article class="type-card" (click)="open(t)">
            <div class="card-actions" (click)="$event.stopPropagation()">
              <button title="Редактировать" (click)="edit(t)">✎</button>
              <button title="Удалить" (click)="remove(t)">🗑</button>
            </div>
            <div class="card-body">
              <h3 class="card-name">{{ t.name }}</h3>
              <span class="card-count mono">{{ t.deviceCount }} шт.</span>
            </div>
          </article>
        }
      </div>
    }

    <button class="btn btn-primary fab" (click)="addType()">
      Добавить тип <span class="plus">＋</span>
    </button>

    @if (formOpen()) {
      <app-device-type-form
        [initial]="editing()"
        (save)="onSave($event)"
        (cancel)="closeForm()" />
    }
  `,
  styles: [
    `
      :host { display: block; }
      .toolbar {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 18px;
        padding: 14px 18px;
        background: var(--c-card-soft);
        border-radius: var(--r-pill);
        margin-bottom: 22px;
      }
      .search {
        display: flex; align-items: center; gap: 8px;
        background: var(--c-surface);
        border-radius: var(--r-pill);
        padding: 8px 16px;
        color: var(--c-muted);
      }
      .search-input { border: 0; outline: 0; background: none; font-size: 14px; width: 100%; color: var(--c-text); }
      .toolbar-title { text-align: center; text-transform: uppercase; letter-spacing: 0.06em; font-size: 14px; color: var(--c-card-ink); }
      .tabs { display: flex; gap: 8px; justify-self: end; background: var(--c-surface); border-radius: var(--r-pill); padding: 4px; }
      .tabs button {
        border: 0; background: none; padding: 8px 18px; border-radius: var(--r-pill);
        font-weight: 600; font-size: 13px; text-transform: uppercase; color: var(--c-text-soft);
      }
      .tabs button.active { background: var(--c-accent); color: #0d1320; }

      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; }
      .type-card {
        position: relative;
        aspect-ratio: 1 / 1;
        background: var(--c-card);
        color: var(--c-card-ink);
        border-radius: var(--r-md);
        cursor: pointer;
        display: flex;
        transition: transform .1s ease, box-shadow .15s ease;
      }
      .type-card:hover { transform: translateY(-2px); box-shadow: var(--sh-2); }
      .card-actions { position: absolute; top: 12px; right: 12px; display: flex; gap: 8px; }
      .card-actions button { border: 1px solid var(--c-border); background: var(--c-surface); color: var(--c-text); width: 30px; height: 30px; border-radius: 8px; font-size: 14px; }
      .card-actions button:hover { background: var(--c-surface-2); }
      .card-body { margin: auto; text-align: center; padding: 16px; }
      .card-name { text-transform: uppercase; font-size: 15px; letter-spacing: 0.02em; }
      .card-count { display: block; margin-top: 8px; font-size: 13px; color: var(--c-card-ink-soft); }

      .hint { color: var(--c-muted); padding: 24px 4px; }

      .fab { position: fixed; right: 28px; bottom: 26px; z-index: 10; }
      .plus { font-size: 18px; }
    `,
  ],
})
export class DeviceTypesComponent {
  private readonly service = inject(DeviceTypeService);
  private readonly router = inject(Router);

  protected readonly types = signal<DeviceType[]>([]);
  protected readonly loading = signal(true);
  protected readonly scope = signal<DeviceTypeScope>('all');
  protected readonly search = signal('');

  // состояние модалки
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<DeviceType | null>(null);

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.service.list(this.scope(), this.search()).subscribe((list) => {
      this.types.set(list);
      this.loading.set(false);
    });
  }

  setScope(s: DeviceTypeScope): void {
    this.scope.set(s);
    this.load();
  }

  onSearch(e: Event): void {
    this.search.set((e.target as HTMLInputElement).value);
    this.load();
  }

  open(t: DeviceType): void {
    this.router.navigate(['/types', t.id, 'devices']);
  }

  addType(): void {
    this.editing.set(null);
    this.formOpen.set(true);
  }

  edit(t: DeviceType): void {
    this.editing.set(t);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
  }

  onSave(payload: DeviceTypePayload): void {
    const editing = this.editing();
    const request$ = editing
      ? this.service.update(editing.id, payload)
      : this.service.create(payload);
    request$.subscribe(() => {
      this.closeForm();
      this.load();
    });
  }

  remove(t: DeviceType): void {
    if (confirm(`Удалить тип «${t.name}»?`)) {
      this.service.remove(t.id).subscribe(() => this.load());
    }
  }
}
