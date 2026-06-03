import { ChangeDetectionStrategy, Component, inject, input, output, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CharacteristicDef, CharacteristicKind, DeviceType, DeviceTypePayload } from '../../core/models';
import { ModalComponent } from '../../shared/modal/modal.component';
import { genId } from '../../core/services/mock.util';

@Component({
  selector: 'app-device-type-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalComponent],
  template: `
    <app-modal [title]="initial() ? 'Изменить тип устройства' : 'Добавить тип устройства'"
               [maxWidth]="640" (closed)="cancel.emit()">

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="field">
          <label for="type-name">Название</label>
          <input id="type-name" class="input" formControlName="name" placeholder="Напр.: Контроллер" />
          @if (nameInvalid) { <span class="err">Укажите название</span> }
        </div>

        <div class="chars">
          <div class="chars-head">
            <span>Характеристика</span>
            <span>Вид</span>
            <span>Ед.</span>
            <span></span>
          </div>

          <div formArrayName="characteristics">
            @for (row of characteristics.controls; track row; let i = $index) {
              <div class="chars-row" [formGroupName]="i">
                <input class="input sm" formControlName="name" placeholder="Название характеристики" />
                <select class="input sm" formControlName="kind">
                  <option value="number">Число</option>
                  <option value="text">Текст</option>
                  <option value="document">Документ</option>
                </select>
                @if (row.get('kind')?.value === 'document') {
                  <span class="no-unit">—</span>
                } @else {
                  <input class="input sm" formControlName="unit" placeholder="мм, г…" />
                }
                <button type="button" class="icon-btn" title="Удалить" (click)="removeChar(i)">🗑</button>
              </div>
            } @empty {
              <p class="empty">Пока нет характеристик. Добавьте первую.</p>
            }
          </div>

          <button type="button" class="add-char" (click)="addChar()">＋ Добавить характеристику</button>
        </div>
      </form>

      <div footer>
        <button type="button" class="btn btn-outline" (click)="cancel.emit()">Отмена</button>
        <button type="button" class="btn btn-primary" (click)="submit()">Сохранить</button>
      </div>
    </app-modal>
  `,
  styles: [
    `
      form { display: flex; flex-direction: column; gap: 20px; }
      .err { color: var(--c-danger); font-size: 12px; }

      .chars { border: 1px solid var(--c-border); border-radius: var(--r-md); overflow: hidden; }
      .chars-head, .chars-row {
        display: grid;
        grid-template-columns: 1fr 120px 90px 40px;
        gap: 10px;
        align-items: center;
        padding: 10px 14px;
      }
      .chars-head {
        background: var(--c-surface-2);
        border-bottom: 1px solid var(--c-border);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        font-weight: 600;
        color: var(--c-text-soft);
      }
      .chars-row { border-bottom: 1px solid var(--c-border); }
      .input.sm { padding: 8px 10px; font-size: 14px; }
      .icon-btn { border: 0; background: none; font-size: 15px; border-radius: 6px; height: 32px; }
      .icon-btn:hover { background: var(--c-surface-2); }
      .no-unit { text-align: center; color: var(--c-muted); }
      .empty { padding: 16px 14px; color: var(--c-muted); font-size: 13px; }
      .add-char {
        width: 100%; border: 0; background: var(--c-surface-2);
        padding: 11px; font-weight: 600; font-size: 13px; color: var(--c-accent);
      }
      .add-char:hover { background: var(--c-accent-soft); }
    `,
  ],
})
export class DeviceTypeFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  /** null → создание; объект → редактирование */
  readonly initial = input<DeviceType | null>(null);

  readonly save = output<DeviceTypePayload>();
  readonly cancel = output<void>();

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    characteristics: this.fb.array<FormGroup>([]),
  });

  get characteristics(): FormArray<FormGroup> {
    return this.form.controls.characteristics;
  }

  get nameInvalid(): boolean {
    const c = this.form.controls.name;
    return c.invalid && c.touched;
  }

  ngOnInit(): void {
    const init = this.initial();
    if (init) {
      this.form.controls.name.setValue(init.name);
      init.characteristics.forEach((c) => this.characteristics.push(this.charGroup(c)));
    } else {
      // дефолтные характеристики как в макете
      ['Длина', 'Ширина', 'Высота', 'Вес'].forEach((n) =>
        this.characteristics.push(this.charGroup({ id: genId('c'), name: n, unit: 'мм', kind: 'number' })),
      );
      this.characteristics.push(this.charGroup({ id: genId('c'), name: 'Паспорт', kind: 'document' }));
    }
  }

  private charGroup(c: Partial<CharacteristicDef>): FormGroup {
    return this.fb.nonNullable.group({
      id: [c.id ?? genId('c')],
      name: [c.name ?? '', Validators.required],
      kind: [(c.kind ?? 'text') as CharacteristicKind],
      unit: [c.unit ?? ''],
    });
  }

  addChar(): void {
    this.characteristics.push(this.charGroup({ kind: 'number' }));
  }

  removeChar(i: number): void {
    this.characteristics.removeAt(i);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const characteristics: CharacteristicDef[] = raw.characteristics.map((c: any) => ({
      id: c.id,
      name: c.name.trim(),
      kind: c.kind,
      unit: c.kind === 'document' ? undefined : (c.unit?.trim() || undefined),
    }));
    this.save.emit({ name: raw.name.trim(), characteristics });
  }
}
