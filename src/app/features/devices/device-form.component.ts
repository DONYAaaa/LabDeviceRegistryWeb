import { ChangeDetectionStrategy, Component, inject, input, output, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CharacteristicValue, Device, DeviceType } from '../../core/models';
import { ModalComponent } from '../../shared/modal/modal.component';

@Component({
  selector: 'app-device-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, ModalComponent],
  template: `
    <app-modal [title]="'Добавить устройство · ' + type().name" [maxWidth]="620" (closed)="cancel.emit()">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="grid2">
          <div class="field">
            <label for="num">Номер устройства</label>
            <input id="num" class="input" formControlName="number" placeholder="0001" />
            @if (invalid('number')) { <span class="err">Укажите номер</span> }
          </div>
          <div class="field">
            <label for="loc">Место расположения</label>
            <input id="loc" class="input" formControlName="location" placeholder="Лаборатория, стенд №…" />
          </div>
          <div class="field">
            <label for="rel">Дата выпуска</label>
            <input id="rel" class="input" type="date" formControlName="releaseDate" />
          </div>
          <div class="field">
            <label for="com">Дата ввода в эксплуатацию</label>
            <input id="com" class="input" type="date" formControlName="commissionDate" />
          </div>
          <div class="field span2">
            <label for="resp">Ответственные <span class="muted">(через запятую)</span></label>
            <input id="resp" class="input" formControlName="responsible" placeholder="Иванов И.И., Петров П.П." />
          </div>
        </div>

        @if (type().characteristics.length) {
          <div class="chars" formGroupName="values">
            <div class="chars-head">Характеристики</div>
            @for (c of type().characteristics; track c.id) {
              <div class="chars-row">
                <label [for]="'c-' + c.id">{{ c.name }}@if (c.unit) { <span class="muted">, {{ c.unit }}</span> }</label>
                @if (c.kind === 'document') {
                  <input [id]="'c-' + c.id" class="input" [formControlName]="c.id" placeholder="Ссылка на документ" />
                } @else {
                  <input [id]="'c-' + c.id" class="input" [formControlName]="c.id"
                         [type]="c.kind === 'number' ? 'number' : 'text'" />
                }
              </div>
            }
          </div>
        }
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
      .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
      .span2 { grid-column: 1 / -1; }
      .err { color: var(--c-danger); font-size: 12px; }

      .chars { border: 1px solid var(--c-border); border-radius: var(--r-md); overflow: hidden; }
      .chars-head {
        background: var(--c-surface-2); border-bottom: 1px solid var(--c-border);
        padding: 10px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em;
        font-weight: 600; color: var(--c-text-soft);
      }
      .chars-row {
        display: grid; grid-template-columns: 200px 1fr; gap: 14px; align-items: center;
        padding: 10px 14px; border-bottom: 1px solid var(--c-border);
      }
      .chars-row:last-child { border-bottom: 0; }
      .chars-row label { font-size: 14px; font-weight: 500; }
      .chars-row .input { padding: 8px 10px; font-size: 14px; }

      @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } .chars-row { grid-template-columns: 1fr; } }
    `,
  ],
})
export class DeviceFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly type = input.required<DeviceType>();

  readonly save = output<Omit<Device, 'id'>>();
  readonly cancel = output<void>();

  form!: FormGroup;

  invalid(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }

  ngOnInit(): void {
    const valueControls: Record<string, FormControl> = {};
    for (const c of this.type().characteristics) {
      valueControls[c.id] = this.fb.nonNullable.control('');
    }

    this.form = this.fb.nonNullable.group({
      number: ['', Validators.required],
      location: [''],
      releaseDate: [''],
      commissionDate: [''],
      responsible: [''],
      values: this.fb.nonNullable.group(valueControls),
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const today = new Date().toISOString().slice(0, 10);

    const characteristics: CharacteristicValue[] = this.type().characteristics.map((c) => {
      const v = (raw.values as Record<string, string>)[c.id] ?? '';
      return c.kind === 'document'
        ? { defId: c.id, name: c.name, value: '', documentUrl: v || undefined }
        : { defId: c.id, name: c.name, value: c.unit ? `${v} ${c.unit}`.trim() : v };
    });

    const responsible = (raw.responsible as string)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    this.save.emit({
      typeId: this.type().id,
      number: raw.number,
      releaseDate: raw.releaseDate || undefined,
      commissionDate: raw.commissionDate || undefined,
      stateUpdatedDate: today,
      responsible,
      location: raw.location,
      photos: [],
      characteristics,
      timeline: [{ id: 'e-init', date: today, status: 'Создано устройство' }],
    });
  }
}
