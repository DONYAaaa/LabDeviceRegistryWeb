import { CharacteristicValue } from './characteristic.model';
import { TimelineEvent } from './timeline-event.model';

/** Устройство — конкретный экземпляр определённого типа. */
export interface Device {
  id: string;
  typeId: string;
  number: string;             // «0001»
  releaseDate?: string;       // дата выпуска
  commissionDate?: string;    // дата ввода в эксплуатацию
  stateUpdatedDate?: string;  // дата обновления состояния
  responsible: string[];      // ответственные
  location: string;           // место расположения
  photos: string[];
  characteristics: CharacteristicValue[];
  timeline: TimelineEvent[];
}

/** Краткая карточка устройства для списков/главной. */
export interface DeviceSummary {
  id: string;
  typeId: string;
  number: string;
  commissionDate?: string;
  stateUpdatedDate?: string;
  responsible: string[];
  location: string;
}
