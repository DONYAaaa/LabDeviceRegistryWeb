import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Device, DeviceSummary } from '../models';
import { mockOk, mockError, genId } from './mock.util';
import { MOCK_DEVICES } from './mock-data';
import { environment } from '../../../environments/environment';

/** Набор фильтров для списка устройств. */
export interface DeviceFilter {
  responsible?: string;
  location?: string;
  commissionFrom?: string;
  commissionTo?: string;
}

/**
 * Устройства. Мок-CRUD в памяти.
 * Реальные вызовы: `${apiUrl}/devices`, `${apiUrl}/device-types/:id/devices`.
 */
@Injectable({ providedIn: 'root' })
export class DeviceService {
  private store: Device[] = structuredClone(MOCK_DEVICES);

  /** Список устройств конкретного типа (карточки) с поиском и фильтром. */
  listByType(typeId: string, search = '', filter: DeviceFilter = {}): Observable<DeviceSummary[]> {
    const q = search.trim().toLowerCase();
    const resp = filter.responsible?.trim().toLowerCase();
    const loc = filter.location?.trim().toLowerCase();

    const result = this.store
      .filter((d) => d.typeId === typeId)
      .filter((d) => (q ? d.number.toLowerCase().includes(q) : true))
      .filter((d) => (resp ? d.responsible.join(', ').toLowerCase().includes(resp) : true))
      .filter((d) => (loc ? d.location.toLowerCase().includes(loc) : true))
      .filter((d) => (filter.commissionFrom ? (d.commissionDate ?? '') >= filter.commissionFrom : true))
      .filter((d) => (filter.commissionTo ? (d.commissionDate ?? '') <= filter.commissionTo : true))
      .map(toSummary);
    return mockOk(result);
  }

  /** Последние устройства взаимодействия (главная). */
  recent(limit = 8): Observable<DeviceSummary[]> {
    const result = this.store.slice(0, limit).map(toSummary);
    return mockOk(result);
  }

  getById(id: string): Observable<Device | undefined> {
    if (environment.useMocks) {
      return mockOk(this.store.find((d) => d.id === id));
    }
    // TODO(.NET): this.http.get<Device>(`${environment.apiUrl}/devices/${id}`)
    throw new Error('API не подключён');
  }

  create(device: Omit<Device, 'id'>): Observable<Device> {
    const created: Device = { ...device, id: genId('d') };
    this.store = [created, ...this.store];
    return mockOk(created);
  }

  /** Частичное обновление устройства (фото, характеристики, таймлайн и т.д.). */
  update(id: string, patch: Partial<Device>): Observable<Device> {
    if (environment.useMocks) {
      this.store = this.store.map((d) => (d.id === id ? { ...d, ...patch } : d));
      const updated = this.store.find((d) => d.id === id);
      return updated ? mockOk(updated) : mockError(404, 'Устройство не найдено') as unknown as Observable<Device>;
    }
    // TODO(.NET): this.http.patch<Device>(`${environment.apiUrl}/devices/${id}`, patch)
    throw new Error('API не подключён');
  }
}

function toSummary(d: Device): DeviceSummary {
  return {
    id: d.id,
    typeId: d.typeId,
    number: d.number,
    commissionDate: d.commissionDate,
    stateUpdatedDate: d.stateUpdatedDate,
    responsible: d.responsible,
    location: d.location,
  };
}
