import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ModalComponent } from '../modal/modal.component';

/**
 * Переиспользуемое модальное окно подтверждения.
 *
 * <app-confirm-dialog title="Удалить?" message="…" [danger]="true"
 *    (confirm)="…" (cancel)="…" />
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModalComponent],
  template: `
    <app-modal [title]="title()" [maxWidth]="420" (closed)="cancel.emit()">
      <p class="message">{{ message() }}</p>
      <div footer>
        <button type="button" class="btn btn-outline" (click)="cancel.emit()">{{ cancelText() }}</button>
        <button type="button" class="btn" [class.btn-danger]="danger()" [class.btn-primary]="!danger()"
                (click)="confirm.emit()">{{ confirmText() }}</button>
      </div>
    </app-modal>
  `,
  styles: [
    `
      .message { margin: 0; font-size: 15px; color: var(--c-text-soft); line-height: 1.5; }
    `,
  ],
})
export class ConfirmDialogComponent {
  readonly title = input('Подтвердите действие');
  readonly message = input('');
  readonly confirmText = input('Подтвердить');
  readonly cancelText = input('Отмена');
  readonly danger = input(false);

  readonly confirm = output<void>();
  readonly cancel = output<void>();
}
