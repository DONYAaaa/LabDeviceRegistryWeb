/** Тип значения характеристики. */
export type CharacteristicKind = 'text' | 'number' | 'document';

/**
 * Определение характеристики на уровне ТИПА устройства
 * (например: «Длина», ед. «мм», вид number).
 */
export interface CharacteristicDef {
  id: string;
  name: string;
  unit?: string;
  kind: CharacteristicKind;
}

/** Значение характеристики на КОНКРЕТНОМ устройстве. */
export interface CharacteristicValue {
  defId: string;
  name: string;
  value: string;
  /** для kind === 'document' — ссылка на файл (паспорт и т.п.) */
  documentUrl?: string;
}
