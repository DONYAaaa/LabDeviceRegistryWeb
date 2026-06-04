import { ChangeDetectionStrategy, Component, inject, input, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { CharacteristicValue, Device, TimelineEvent } from '../../core/models';
import { DeviceService } from '../../core/services/device.service';
import { ModalComponent } from '../../shared/modal/modal.component';
import { ConfirmDialogComponent } from '../../shared/confirm/confirm-dialog.component';
import { genId } from '../../core/services/mock.util';

@Component({
  selector: 'app-device-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ModalComponent, ConfirmDialogComponent],
  template: `
    @if (loading()) {
      <p class="hint">Загрузка…</p>
    } @else if (!device()) {
      <p class="hint">Устройство не найдено.</p>
    } @else {
      <header class="head">
        <button class="back" (click)="goBack()" title="Назад">←</button>
        <h2>Устройство №{{ device()!.number }}
          @if (device()!.releaseDate) { <span class="muted">· дата выпуска {{ device()!.releaseDate }}</span> }
        </h2>
      </header>

      <div class="layout">
        <!-- Левая колонка: галерея + характеристики -->
        <section class="left">
          <div class="gallery">
            <div class="photo">
              @if (photos().length) {
                <img [src]="photos()[photoIndex()]" alt="Фото устройства" />
                <button class="rm-photo" title="Удалить фото" (click)="removePhoto()">🗑</button>
              } @else {
                <span>Фотография устройства</span>
              }
              @if (photos().length > 1) {
                <button class="nav prev" (click)="prevPhoto()" aria-label="Назад">←</button>
                <button class="nav next" (click)="nextPhoto()" aria-label="Вперёд">→</button>
              }
            </div>

            <div class="gallery-bar">
              <div class="dots">
                @for (p of photos(); track $index) {
                  <button class="dot" [class.active]="$index === photoIndex()" (click)="photoIndex.set($index)"></button>
                }
              </div>
              <label class="add-photo">
                ＋ Фото
                <input type="file" accept="image/*" hidden (change)="onPhotoFile($event)" />
              </label>
            </div>
          </div>

          <table class="chars">
            <thead><tr><th>Характеристика</th><th>Данные</th></tr></thead>
            <tbody>
              @for (c of device()!.characteristics; track c.defId) {
                <tr>
                  <td>{{ c.name }}</td>
                  <td>
                    @if (c.documentUrl) { <a [href]="c.documentUrl" target="_blank">📄 Открыть</a> }
                    @else { {{ c.value || '—' }} }
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="chars-actions">
            <button class="icon-btn" title="Редактировать характеристики" (click)="openEditChars()">✎</button>
          </div>
        </section>

        <!-- Правая колонка: таймлайн -->
        <section class="timeline-panel">
          <div class="tl-head">
            <span>Жизненный цикл</span>
            <button class="tl-add" (click)="openAddEvent()">＋ Событие</button>
          </div>
          <div class="timeline">
            @for (e of device()!.timeline; track e.id; let last = $last) {
              <div class="event">
                <time class="mono">{{ e.date }}</time>
                <div class="event-status">
                  <span>{{ e.status }}</span>
                  @if (e.documentUrl) { <a [href]="e.documentUrl" target="_blank" title="Документ">📄</a> }
                </div>
                <button class="ev-del" title="Удалить событие" (click)="askDeleteEvent(e)">🗑</button>
              </div>
              @if (!last) { <div class="connector">↑</div> }
            } @empty {
              <p class="hint">Событий пока нет.</p>
            }
          </div>
        </section>
      </div>

      <!-- Редактирование характеристик / документов -->
      @if (editCharsOpen()) {
        <app-modal title="Характеристики устройства" [maxWidth]="640" (closed)="editCharsOpen.set(false)">
          <div class="edit-chars">
            @for (row of charsDraft; track $index) {
              <div class="ec-row">
                <input class="input sm name" [(ngModel)]="row.name" placeholder="Характеристика" />
                <input class="input sm" [(ngModel)]="row.value" placeholder="Значение" />
                <input class="input sm" [(ngModel)]="row.documentUrl" placeholder="Ссылка на документ (опц.)" />
                <button type="button" class="icon-btn" title="Удалить" (click)="removeCharRow($index)">🗑</button>
              </div>
            }
            <button type="button" class="add-row" (click)="addCharRow()">＋ Добавить характеристику</button>
          </div>
          <div footer>
            <button type="button" class="btn btn-outline" (click)="editCharsOpen.set(false)">Отмена</button>
            <button type="button" class="btn btn-primary" (click)="saveChars()">Сохранить</button>
          </div>
        </app-modal>
      }

      <!-- Добавление события -->
      @if (addEventOpen()) {
        <app-modal title="Новое событие" [maxWidth]="460" (closed)="addEventOpen.set(false)">
          <div class="event-form">
            <div class="field">
              <label>Дата</label>
              <input class="input" type="date" [(ngModel)]="eventDraft.date" />
            </div>
            <div class="field">
              <label>Статус</label>
              <input class="input" [(ngModel)]="eventDraft.status" placeholder="Напр.: Отправлен в лабораторию" />
            </div>
            <div class="field">
              <label>Ссылка на документ <span class="muted">(опц.)</span></label>
              <input class="input" [(ngModel)]="eventDraft.documentUrl" placeholder="https://…" />
            </div>
          </div>
          <div footer>
            <button type="button" class="btn btn-outline" (click)="addEventOpen.set(false)">Отмена</button>
            <button type="button" class="btn btn-primary" (click)="saveEvent()">Добавить</button>
          </div>
        </app-modal>
      }

      <!-- Подтверждение удаления события -->
      @if (eventToDelete()) {
        <app-confirm-dialog
          title="Удалить событие?"
          [message]="'«' + eventToDelete()!.status + '» от ' + eventToDelete()!.date + ' будет удалено из истории. Действие необратимо.'"
          confirmText="Удалить"
          [danger]="true"
          (confirm)="confirmDeleteEvent()"
          (cancel)="eventToDelete.set(null)" />
      }
    }
  `,
  styles: [
    `
      :host { display: block; }
      .head { display: flex; align-items: center; gap: 14px; background: var(--c-card-soft); color: var(--c-card-ink); border-radius: var(--r-pill); padding: 12px 18px; margin-bottom: 18px; }
      .head h2 { text-transform: uppercase; font-size: 15px; letter-spacing: 0.04em; }
      .head .muted { color: var(--c-card-ink-soft); }
      .back { border: 0; background: var(--c-surface); width: 36px; height: 36px; border-radius: 50%; font-size: 17px; }
      .back:hover { background: var(--c-border); }

      .layout { display: grid; grid-template-columns: minmax(320px, 480px) 1fr; gap: 22px; align-items: start; }

      .gallery { margin-bottom: 16px; }
      .photo {
        position: relative; aspect-ratio: 4 / 3; border-radius: var(--r-md); display: grid; place-items: center;
        background: linear-gradient(135deg, var(--c-surface-2), var(--c-card));
        color: var(--c-card-ink); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; overflow: hidden;
      }
      .photo img { width: 100%; height: 100%; object-fit: cover; }
      .nav {
        position: absolute; top: 50%; transform: translateY(-50%);
        border: 0; background: rgba(0,0,0,.4); color: #fff; width: 38px; height: 38px; border-radius: 50%; font-size: 16px;
      }
      .nav:hover { background: rgba(0,0,0,.6); }
      .nav.prev { left: 10px; } .nav.next { right: 10px; }
      .rm-photo { position: absolute; top: 10px; right: 10px; border: 0; background: rgba(255,255,255,.7); width: 32px; height: 32px; border-radius: 8px; }

      .gallery-bar { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
      .dots { display: flex; gap: 6px; }
      .dot { width: 9px; height: 9px; border-radius: 50%; border: 0; background: var(--c-border-2); }
      .dot.active { background: var(--c-accent); }
      .add-photo { cursor: pointer; font-size: 13px; font-weight: 600; color: var(--c-accent); padding: 6px 12px; border-radius: var(--r-pill); }
      .add-photo:hover { background: var(--c-accent-soft); }

      .chars { width: 100%; border-collapse: collapse; background: var(--c-surface); border-radius: var(--r-sm); overflow: hidden; }
      .chars th, .chars td { border: 1px solid var(--c-border); padding: 11px 14px; text-align: left; font-size: 14px; }
      .chars th { text-transform: uppercase; font-size: 12px; letter-spacing: 0.03em; background: var(--c-surface-2); }
      .chars a { color: var(--c-accent); }
      .chars-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }

      .timeline-panel { background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--r-lg); overflow: hidden; }
      .tl-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 22px; border-bottom: 1px solid var(--c-border); text-transform: uppercase; font-size: 13px; letter-spacing: 0.04em; font-weight: 600; }
      .tl-add { border: 0; background: var(--c-accent-soft); color: var(--c-accent); font-weight: 600; font-size: 12px; padding: 7px 12px; border-radius: var(--r-pill); }
      .timeline { display: flex; flex-direction: column; gap: 6px; padding: 22px 26px; max-height: 64vh; overflow: auto; }
      .event { display: grid; grid-template-columns: 120px 1fr auto; align-items: center; gap: 16px; }
      .event time { color: var(--c-text-soft); font-size: 13px; }
      .event-status { display: flex; align-items: center; gap: 10px; font-weight: 600; text-transform: uppercase; font-size: 14px; }
      .ev-del { border: 0; background: none; color: var(--c-muted); width: 30px; height: 30px; border-radius: 8px; font-size: 14px; opacity: 0; transition: opacity .12s ease, background .12s ease, color .12s ease; }
      .event:hover .ev-del { opacity: 1; }
      .ev-del:hover { background: rgba(248, 113, 113, .14); color: var(--c-danger); }
      .connector { color: var(--c-muted); text-align: center; padding-left: 136px; }

      .icon-btn { border: 1px solid var(--c-border-2); background: var(--c-surface); font-size: 15px; border-radius: 8px; width: 38px; height: 34px; }
      .icon-btn:hover { background: var(--c-surface-2); }

      .edit-chars { display: flex; flex-direction: column; gap: 10px; }
      .ec-row { display: grid; grid-template-columns: 1fr 1fr 1.2fr 40px; gap: 8px; align-items: center; }
      .ec-row .input.sm { padding: 8px 10px; font-size: 14px; }
      .add-row { border: 0; background: var(--c-surface-2); color: var(--c-accent); font-weight: 600; font-size: 13px; padding: 10px; border-radius: var(--r-sm); }
      .add-row:hover { background: var(--c-accent-soft); }

      .event-form { display: flex; flex-direction: column; gap: 14px; }
      .hint { color: var(--c-muted); padding: 24px 4px; }

      @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
    `,
  ],
})
export class DeviceCardComponent implements OnInit {
  private readonly service = inject(DeviceService);
  private readonly location = inject(Location);

  readonly deviceId = input.required<string>();

  protected readonly device = signal<Device | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly photoIndex = signal(0);

  protected readonly editCharsOpen = signal(false);
  protected readonly addEventOpen = signal(false);
  protected readonly eventToDelete = signal<TimelineEvent | null>(null);

  protected charsDraft: CharacteristicValue[] = [];
  protected eventDraft: { date: string; status: string; documentUrl: string } = {
    date: '', status: '', documentUrl: '',
  };

  ngOnInit(): void {
    this.service.getById(this.deviceId()).subscribe((d) => {
      this.device.set(d);
      this.loading.set(false);
    });
  }

  protected photos(): string[] {
    return this.device()?.photos ?? [];
  }

  goBack(): void {
    this.location.back();
  }

  // ---- Галерея ----
  nextPhoto(): void {
    this.photoIndex.update((i) => (i + 1) % this.photos().length);
  }
  prevPhoto(): void {
    const n = this.photos().length;
    this.photoIndex.update((i) => (i - 1 + n) % n);
  }
  onPhotoFile(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const photos = [...this.photos(), dataUrl];
      this.persist({ photos }, () => this.photoIndex.set(photos.length - 1));
    };
    reader.readAsDataURL(file);
  }
  removePhoto(): void {
    const photos = this.photos().filter((_, i) => i !== this.photoIndex());
    this.persist({ photos }, () => this.photoIndex.set(0));
  }

  // ---- Характеристики ----
  openEditChars(): void {
    this.charsDraft = structuredClone(this.device()!.characteristics);
    this.editCharsOpen.set(true);
  }
  addCharRow(): void {
    this.charsDraft = [...this.charsDraft, { defId: genId('c'), name: '', value: '' }];
  }
  removeCharRow(i: number): void {
    this.charsDraft = this.charsDraft.filter((_, idx) => idx !== i);
  }
  saveChars(): void {
    const characteristics = this.charsDraft
      .filter((c) => c.name.trim())
      .map((c) => ({ ...c, documentUrl: c.documentUrl?.trim() || undefined }));
    this.persist({ characteristics }, () => this.editCharsOpen.set(false));
  }

  // ---- Таймлайн ----
  openAddEvent(): void {
    this.eventDraft = { date: new Date().toISOString().slice(0, 10), status: '', documentUrl: '' };
    this.addEventOpen.set(true);
  }
  saveEvent(): void {
    if (!this.eventDraft.status.trim() || !this.eventDraft.date) return;
    const event: TimelineEvent = {
      id: genId('e'),
      date: this.eventDraft.date,
      status: this.eventDraft.status.trim(),
      documentUrl: this.eventDraft.documentUrl.trim() || undefined,
    };
    // новые события сверху + дата обновления состояния = дата события
    const timeline = [event, ...this.device()!.timeline];
    this.persist({ timeline, stateUpdatedDate: event.date }, () => this.addEventOpen.set(false));
  }

  askDeleteEvent(e: TimelineEvent): void {
    this.eventToDelete.set(e);
  }
  confirmDeleteEvent(): void {
    const target = this.eventToDelete();
    if (!target) return;
    const timeline = this.device()!.timeline.filter((x) => x.id !== target.id);
    this.persist({ timeline }, () => this.eventToDelete.set(null));
  }

  /** Сохранить патч в мок-сервис и обновить локальное состояние. */
  private persist(patch: Partial<Device>, done?: () => void): void {
    this.service.update(this.deviceId(), patch).subscribe((updated) => {
      this.device.set(updated);
      done?.();
    });
  }
}
