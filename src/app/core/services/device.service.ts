import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Device, DeviceSummary } from '../models';
import { mockOk, genId } from './mock.util';
import { MOCK_DEVICES } from './mock-data';
import { environment } from '../../../environments/environment';

/**
 * Устройства. Мок-CRUD в памяти.
 * Реальные вызовы: `${apiUrl}/devices`, `${apiUrl}/device-types/:id/devices`.
 */
@Injectable({ providedIn: 'root' })
export class DeviceService {
  private store: Device[] = structuredClone(MOCK_DEVICES);

  /** Список устройств конкретного типа (карточки). */
  listByType(typeId: string, search = ''): Observable<DeviceSummary[]> {
    const q = search.trim().toLowerCase();
    const result = this.store
      .filter((d) => d.typeId === typeId)
      .filter((d) => (q ? d.number.toLowerCase().includes(q) : true))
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
