import { CharacteristicDef } from './characteristic.model';

/** Тип устройства — задаёт набор характеристик для своих устройств. */
export interface DeviceType {
  id: string;
  name: string;
  characteristics: CharacteristicDef[];
  /** владелец типа — нужен для вкладки «Мои» */
  ownerId?: string;
  /** кол-во устройств этого типа (для карточки списка) */
  deviceCount: number;
}

/** Полезная нагрузка создания/редактирования типа. */
export interface DeviceTypePayload {
  name: string;
  characteristics: CharacteristicDef[];
}
