import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
} from '@angular/core';

/**
 * Универсальная модалка с затемнённым фоном.
 * Контент проецируется через <ng-content>, действия — в слот [footer].
 *
 * <app-modal title="…" (closed)="…">
 *   …тело…
 *   <div footer> …кнопки… </div>
 * </app-modal>
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="backdrop" (click)="onBackdrop($event)">
      <div class="dialog" role="dialog" aria-modal="true" [style.max-width.px]="maxWidth()">
        <header class="dialog-head">
          <h2 class="dialog-title">{{ title() }}</h2>
          <button class="close" type="button" (click)="closed.emit()" aria-label="Закрыть">✕</button>
        </header>

        <div class="dialog-body">
          <ng-content />
        </div>

        <footer class="dialog-foot">
          <ng-content select="[footer]" />
        </footer>
      </div>
    </div>
  `,
  styles: [
    `
      .backdrop {
        position: fixed;
        inset: 0;
        z-index: 100;
        display: grid;
        place-items: center;
        padding: 24px;
        background: rgba(16, 24, 40, 0.45);
        backdrop-filter: blur(2px);
        animation: fade 0.12s ease;
      }
      .dialog {
        width: 100%;
        max-height: 88vh;
        display: flex;
        flex-direction: column;
        background: var(--c-surface);
        border: 1px solid var(--c-border);
        border-radius: var(--r-lg);
        box-shadow: var(--sh-3);
        animation: pop 0.14s ease;
      }
      .dialog-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 18px 22px;
        border-bottom: 1px solid var(--c-border);
      }
      .dialog-title {
        font-size: 15px;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .close {
        border: 0;
        background: none;
        font-size: 16px;
        color: var(--c-muted);
        width: 32px;
        height: 32px;
        border-radius: 8px;
      }
      .close:hover { background: var(--c-surface-2); color: var(--c-text); }
      .dialog-body { padding: 22px; overflow: auto; }
      .dialog-foot {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding: 16px 22px;
        border-top: 1px solid var(--c-border);
      }
      @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: none; } }
    `,
  ],
})
export class ModalComponent {
  readonly title = input('');
  readonly maxWidth = input(560);
  /** закрывать по клику на фон */
  readonly closeOnBackdrop = input(true);

  readonly closed = output<void>();

  onBackdrop(e: MouseEvent): void {
    if (this.closeOnBackdrop() && (e.target as HTMLElement).classList.contains('backdrop')) {
      this.closed.emit();
    }
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.closed.emit();
  }
}
