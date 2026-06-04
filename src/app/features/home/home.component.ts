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

        <div class="scroll">
          @if (loadingDevices()) {
            <div class="grid">
              @for (s of [1,2,3,4,5,6]; track s) { <div class="card-skeleton"></div> }
            </div>
          } @else if (devices().length === 0) {
            <p class="hint">Пока нет устройств.</p>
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
          }
        </div>

        <button class="btn btn-outline all" (click)="goAll()">Все устройства</button>
      </section>

      <!-- Блок новостей -->
      <aside class="panel news">
        <h2 class="panel-title">Блок новостей</h2>
        <div class="scroll">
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
        </div>
      </aside>
    </div>
  `,
  styles: [
    `
      :host { display: block; }

      .page { display: grid; grid-template-columns: 1fr 360px; gap: 22px; align-items: stretch; height: calc(100vh - var(--header-h) - 90px); min-height: 480px; }
      .panel { display: flex; flex-direction: column; background: var(--c-surface-2); border: 1px solid var(--c-border); border-radius: var(--r-lg); padding: 22px; min-height: 0; }
      .panel-title { text-align: center; text-transform: uppercase; letter-spacing: 0.05em; font-size: 15px; margin-bottom: 18px; }
      .scroll { flex: 1; overflow: auto; min-height: 0; padding-right: 6px; }

      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
      .device-card { background: var(--c-card); color: var(--c-card-ink); border-radius: var(--r-md); padding: 16px; cursor: pointer; transition: transform .1s ease, box-shadow .15s ease; }
      .device-card:hover { transform: translateY(-2px); box-shadow: var(--sh-2); }
      .dc-title { text-align: center; text-transform: uppercase; font-size: 13px; margin-bottom: 12px; }
      .dc-fields { display: grid; gap: 8px; margin: 0; }
      .dc-fields dt { text-transform: uppercase; font-size: 10px; font-weight: 600; color: var(--c-card-ink-soft); }
      .dc-fields dd { margin: 0; font-size: 13px; }

      .card-skeleton { height: 180px; border-radius: var(--r-md); background: linear-gradient(100deg, var(--c-border) 30%, var(--c-surface) 50%, var(--c-border) 70%); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
      @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }

      .all { margin: 18px auto 0; display: flex; flex: 0 0 auto; }

      .news .scroll { padding-right: 4px; }
      .news-item { padding: 14px 0; border-bottom: 1px solid var(--c-border); }
      .news-item:last-child { border-bottom: 0; }
      .news-item h4 { text-transform: uppercase; font-size: 14px; line-height: 1.35; }
      .news-meta { display: flex; justify-content: space-between; align-items: baseline; margin-top: 8px; color: var(--c-muted); font-size: 12px; }
      .news-meta .author { text-transform: uppercase; font-weight: 600; letter-spacing: 0.03em; }

      .hint { color: var(--c-muted); padding: 12px 4px; }

      @media (max-width: 900px) {
        .page { grid-template-columns: 1fr; height: auto; }
        .panel { max-height: 70vh; }
        .news { order: -1; }
      }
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
