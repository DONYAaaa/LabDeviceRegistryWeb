import { ChangeDetectionStrategy, Component, computed, inject, input, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DeviceSummary, DeviceType, Device } from '../../core/models';
import { DeviceFilter, DeviceService } from '../../core/services/device.service';
import { DeviceTypeService } from '../../core/services/device-type.service';
import { ModalComponent } from '../../shared/modal/modal.component';
import { DeviceFormComponent } from './device-form.component';

@Component({
  selector: 'app-devices',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ModalComponent, DeviceFormComponent],
  template: `
    <div class="toolbar">
      <div class="search">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" />
        </svg>
        <input class="search-input" placeholder="Поиск устройства…"
               [value]="search()" (input)="onSearch($event)" />
      </div>
      <h2 class="toolbar-title">{{ type()?.name || 'Устройство' }}</h2>
      <button class="filter" title="Фильтр" (click)="filterOpen.set(true)">
        ⛛ @if (activeFilterCount() > 0) { <span class="badge">{{ activeFilterCount() }}</span> }
      </button>
    </div>

    @if (loading()) {
      <p class="hint">Загрузка…</p>
    } @else if (devices().length === 0) {
      <p class="hint">Устройств не найдено.</p>
    } @else {
      <div class="grid">
        @for (d of devices(); track d.id) {
          <article class="device-card" (click)="open(d)">
            <h3 class="dc-title">Устройство</h3>
            <dl class="dc-fields">
              <dt>Номер устройства</dt><dd class="mono">№{{ d.number }}</dd>
              <dt>Дата ввода в эксплуатацию</dt><dd>{{ d.commissionDate || '—' }}</dd>
              <dt>Дата обновления состояния</dt><dd>{{ d.stateUpdatedDate || '—' }}</dd>
              <dt>Ответственные</dt><dd>{{ d.responsible.join(', ') || '—' }}</dd>
              <dt>Место расположения</dt><dd>{{ d.location || '—' }}</dd>
            </dl>
          </article>
        }
      </div>
    }

    <button class="btn btn-primary fab" (click)="addDevice()">
      Добавить устройство <span class="plus">＋</span>
    </button>

    <!-- Панель фильтра -->
    @if (filterOpen()) {
      <app-modal title="Фильтр устройств" [maxWidth]="460" (closed)="filterOpen.set(false)">
        <div class="filter-form">
          <div class="field">
            <label>Ответственный</label>
            <input class="input" [(ngModel)]="draft.responsible" placeholder="Фамилия…" />
          </div>
          <div class="field">
            <label>Место расположения</label>
            <input class="input" [(ngModel)]="draft.location" placeholder="Лаборатория…" />
          </div>
          <div class="grid2">
            <div class="field">
              <label>Ввод в эксплуатацию, с</label>
              <input class="input" type="date" [(ngModel)]="draft.commissionFrom" />
            </div>
            <div class="field">
              <label>по</label>
              <input class="input" type="date" [(ngModel)]="draft.commissionTo" />
            </div>
          </div>
        </div>
        <div footer>
          <button type="button" class="btn btn-outline" (click)="resetFilter()">Сбросить</button>
          <button type="button" class="btn btn-primary" (click)="applyFilter()">Применить</button>
        </div>
      </app-modal>
    }

    <!-- Форма добавления устройства -->
    @if (formOpen() && type()) {
      <app-device-form [type]="type()!" (save)="onSaveDevice($event)" (cancel)="formOpen.set(false)" />
    }
  `,
  styles: [
    `
      :host { display: block; }
      .toolbar {
        display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 18px;
        padding: 14px 18px; background: var(--c-card-soft); border-radius: var(--r-pill); margin-bottom: 22px;
      }
      .search { display: flex; align-items: center; gap: 8px; background: var(--c-surface); border-radius: var(--r-pill); padding: 8px 16px; color: var(--c-muted); }
      .search-input { border: 0; outline: 0; background: none; font-size: 14px; width: 100%; color: var(--c-text); }
      .toolbar-title { text-transform: uppercase; letter-spacing: 0.06em; font-size: 14px; color: var(--c-card-ink); }
      .filter { position: relative; border: 0; background: var(--c-surface); min-width: 40px; height: 40px; border-radius: var(--r-pill); padding: 0 12px; font-size: 16px; display: flex; align-items: center; gap: 6px; }
      .filter .badge { background: var(--c-accent); color: #fff; font-size: 11px; font-weight: 600; border-radius: 999px; padding: 1px 7px; }

      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 18px; }
      .device-card {
        background: var(--c-card); color: var(--c-card-ink); border-radius: var(--r-md); padding: 18px; cursor: pointer;
        transition: transform .1s ease, box-shadow .15s ease;
      }
      .device-card:hover { transform: translateY(-2px); box-shadow: var(--sh-2); }
      .dc-title { text-align: center; text-transform: uppercase; font-size: 14px; margin-bottom: 14px; }
      .dc-fields { display: grid; gap: 10px; margin: 0; }
      .dc-fields dt { text-transform: uppercase; font-size: 11px; font-weight: 600; color: var(--c-card-ink-soft); letter-spacing: 0.02em; }
      .dc-fields dd { margin: 0 0 4px; font-size: 14px; }

      .filter-form { display: flex; flex-direction: column; gap: 16px; }
      .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

      .hint { color: var(--c-muted); padding: 24px 4px; }
      .fab { position: fixed; right: 28px; bottom: 26px; z-index: 10; }
      .plus { font-size: 18px; }
    `,
  ],
})
export class DevicesComponent implements OnInit {
  private readonly deviceService = inject(DeviceService);
  private readonly typeService = inject(DeviceTypeService);
  private readonly router = inject(Router);

  /** приходит из роута :typeId через withComponentInputBinding() */
  readonly typeId = input.required<string>();

  protected readonly devices = signal<DeviceSummary[]>([]);
  protected readonly type = signal<DeviceType | null>(null);
  protected readonly loading = signal(true);
  protected readonly search = signal('');

  protected readonly filterOpen = signal(false);
  protected readonly formOpen = signal(false);
  protected readonly filter = signal<DeviceFilter>({});

  /** черновик фильтра для двусторонней привязки в панели */
  protected draft: DeviceFilter = {};

  protected readonly activeFilterCount = computed(
    () => Object.values(this.filter()).filter((v) => !!v).length,
  );

  ngOnInit(): void {
    this.typeService.getById(this.typeId()).subscribe((t) => this.type.set(t ?? null));
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.deviceService.listByType(this.typeId(), this.search(), this.filter()).subscribe((list) => {
      this.devices.set(list);
      this.loading.set(false);
    });
  }

  onSearch(e: Event): void {
    this.search.set((e.target as HTMLInputElement).value);
    this.load();
  }

  applyFilter(): void {
    this.filter.set({ ...this.draft });
    this.filterOpen.set(false);
    this.load();
  }

  resetFilter(): void {
    this.draft = {};
    this.filter.set({});
    this.filterOpen.set(false);
    this.load();
  }

  open(d: DeviceSummary): void {
    this.router.navigate(['/devices', d.id]);
  }

  addDevice(): void {
    this.formOpen.set(true);
  }

  onSaveDevice(device: Omit<Device, 'id'>): void {
    this.deviceService.create(device).subscribe(() => {
      this.formOpen.set(false);
      this.load();
    });
  }
}
