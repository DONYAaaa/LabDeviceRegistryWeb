import { ChangeDetectionStrategy, Component, inject, input, signal, OnInit } from '@angular/core';
import { Device } from '../../core/models';
import { DeviceService } from '../../core/services/device.service';

@Component({
  selector: 'app-device-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <p class="hint">Загрузка…</p>
    } @else if (!device()) {
      <p class="hint">Устройство не найдено.</p>
    } @else {
      <header class="head">
        <h2>Устройство №{{ device()!.number }}
          @if (device()!.releaseDate) { <span class="muted">· дата выпуска {{ device()!.releaseDate }}</span> }
        </h2>
      </header>

      <div class="layout">
        <!-- Левая колонка: фото + характеристики -->
        <section class="left">
          <div class="photo">
            @if (device()!.photos.length) {
              <img [src]="device()!.photos[0]" alt="Фото устройства" />
            } @else {
              <span>Фотография устройства</span>
            }
          </div>

          <table class="chars">
            <thead><tr><th>Характеристика</th><th>Данные</th></tr></thead>
            <tbody>
              @for (c of device()!.characteristics; track c.defId) {
                <tr>
                  <td>{{ c.name }}</td>
                  <td>
                    @if (c.documentUrl) { <a [href]="c.documentUrl">📄 Открыть</a> }
                    @else { {{ c.value || '—' }} }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </section>

        <!-- Правая колонка: таймлайн жизненного цикла -->
        <section class="timeline">
          @for (e of device()!.timeline; track e.id; let last = $last) {
            <div class="event">
              <time class="mono">{{ e.date }}</time>
              <div class="event-status">
                <span>{{ e.status }}</span>
                @if (e.documentUrl) { <a [href]="e.documentUrl" title="Документ">📄</a> }
              </div>
            </div>
            @if (!last) { <div class="connector">↑</div> }
          }
        </section>
      </div>
    }
  `,
  styles: [
    `
      :host { display: block; }
      .head { background: var(--c-card-soft); border-radius: var(--r-pill); padding: 14px 22px; margin-bottom: 18px; }
      .head h2 { text-transform: uppercase; font-size: 15px; letter-spacing: 0.04em; }

      .layout { display: grid; grid-template-columns: minmax(320px, 480px) 1fr; gap: 22px; align-items: start; }

      .photo {
        aspect-ratio: 4 / 3; border-radius: var(--r-md); display: grid; place-items: center;
        background: linear-gradient(135deg, #d8d2cf, #c2bbb7);
        color: #fff; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        overflow: hidden; margin-bottom: 16px;
      }
      .photo img { width: 100%; height: 100%; object-fit: cover; }

      .chars { width: 100%; border-collapse: collapse; background: var(--c-surface); border-radius: var(--r-sm); overflow: hidden; }
      .chars th, .chars td { border: 1px solid var(--c-border); padding: 11px 14px; text-align: left; font-size: 14px; }
      .chars th { text-transform: uppercase; font-size: 12px; letter-spacing: 0.03em; background: var(--c-surface-2); }
      .chars a { color: var(--c-accent); }

      .timeline {
        display: flex; flex-direction: column; gap: 6px;
        background: var(--c-surface); border: 1px solid var(--c-border);
        border-radius: var(--r-lg); padding: 22px 26px; max-height: 70vh; overflow: auto;
      }
      .event { display: grid; grid-template-columns: 120px 1fr; align-items: center; gap: 16px; }
      .event time { color: var(--c-text-soft); font-size: 13px; }
      .event-status { display: flex; align-items: center; gap: 10px; font-weight: 600; text-transform: uppercase; font-size: 14px; }
      .event-status a { text-decoration: none; }
      .connector { color: var(--c-muted); text-align: center; padding-left: 136px; }

      .hint { color: var(--c-muted); padding: 24px 4px; }
    `,
  ],
})
export class DeviceCardComponent implements OnInit {
  private readonly service = inject(DeviceService);

  readonly deviceId = input.required<string>();

  protected readonly device = signal<Device | undefined>(undefined);
  protected readonly loading = signal(true);

  ngOnInit(): void {
    this.service.getById(this.deviceId()).subscribe((d) => {
      this.device.set(d);
      this.loading.set(false);
    });
  }
}
