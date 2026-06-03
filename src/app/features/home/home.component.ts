import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DeviceSummary, NewsItem } from '../../core/models';
import { DeviceService } from '../../core/services/device.service';
import { NewsService } from '../../core/services/news.service';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <!-- Последние устройства взаимодействия -->
      <section class="panel">
        <h2 class="panel-title">Последние устройства взаимодействия</h2>

        @if (loadingDevices()) {
          <p class="hint">Загрузка…</p>
        } @else {
          <div class="grid">
            @for (d of devices(); track d.id) {
              <article class="device-card" (click)="openDevice(d)">
                <h3 class="dc-title">Устройство</h3>
                <dl class="dc-fields">
                  <dt>Номер устройства</dt><dd class="mono">№{{ d.number }}</dd>
                  <dt>Дата ввода в эксплуатацию</dt><dd>{{ d.commissionDate || '—' }}</dd>
                  <dt>Ответственные</dt><dd>{{ d.responsible.join(', ') || '—' }}</dd>
                  <dt>Место расположения</dt><dd>{{ d.location || '—' }}</dd>
                </dl>
              </article>
            }
          </div>
          <button class="btn btn-outline all" (click)="goAll()">Все устройства</button>
        }
      </section>

      <!-- Блок новостей -->
      <aside class="panel news">
        <h2 class="panel-title">Блок новостей</h2>
        @if (news().length === 0) {
          <p class="hint">Новостей нет.</p>
        } @else {
          @for (n of news(); track n.id) {
            <article class="news-item">
              <h4>{{ n.title }}</h4>
              <div class="news-meta">
                <time class="mono">{{ n.date }}</time>
                <span class="author">{{ n.author }}</span>
              </div>
            </article>
          }
        }
      </aside>
    </div>
  `,
  styles: [
    `
      :host { display: block; }
      .page { display: grid; grid-template-columns: 1fr 360px; gap: 22px; align-items: start; }
      .panel { background: var(--c-surface-2); border: 1px solid var(--c-border); border-radius: var(--r-lg); padding: 22px; }
      .panel-title { text-align: center; text-transform: uppercase; letter-spacing: 0.05em; font-size: 15px; margin-bottom: 20px; }

      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
      .device-card { background: var(--c-card); border-radius: var(--r-md); padding: 16px; cursor: pointer; transition: transform .1s ease, box-shadow .15s ease; }
      .device-card:hover { transform: translateY(-2px); box-shadow: var(--sh-2); }
      .dc-title { text-align: center; text-transform: uppercase; font-size: 13px; margin-bottom: 12px; }
      .dc-fields { display: grid; gap: 8px; margin: 0; }
      .dc-fields dt { text-transform: uppercase; font-size: 10px; font-weight: 600; color: #5b4b49; }
      .dc-fields dd { margin: 0; font-size: 13px; }
      .all { margin: 20px auto 0; display: flex; }

      .news-item { padding: 14px 0; border-bottom: 1px solid var(--c-border); }
      .news-item:last-child { border-bottom: 0; }
      .news-item h4 { text-transform: uppercase; font-size: 14px; }
      .news-meta { display: flex; justify-content: space-between; margin-top: 6px; color: var(--c-muted); font-size: 12px; }
      .news-meta .author { text-transform: uppercase; font-weight: 600; }

      .hint { color: var(--c-muted); padding: 12px 4px; }

      @media (max-width: 900px) { .page { grid-template-columns: 1fr; } .news { order: -1; } }
    `,
  ],
})
export class HomeComponent {
  private readonly deviceService = inject(DeviceService);
  private readonly newsService = inject(NewsService);
  private readonly router = inject(Router);

  protected readonly devices = signal<DeviceSummary[]>([]);
  protected readonly news = signal<NewsItem[]>([]);
  protected readonly loadingDevices = signal(true);

  constructor() {
    this.deviceService.recent(8).subscribe((list) => {
      this.devices.set(list);
      this.loadingDevices.set(false);
    });
    this.newsService.list().subscribe((list) => this.news.set(list));
  }

  openDevice(d: DeviceSummary): void { this.router.navigate(['/devices', d.id]); }
  goAll(): void { this.router.navigate(['/types']); }
}
