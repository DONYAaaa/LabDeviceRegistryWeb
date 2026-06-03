import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DeviceType, DeviceTypePayload } from '../models';
import { mockOk, genId } from './mock.util';
import { MOCK_DEVICE_TYPES } from './mock-data';
import { environment } from '../../../environments/environment';

export type DeviceTypeScope = 'all' | 'mine';

/**
 * Типы устройств. Мок-CRUD в памяти.
 * Реальные вызовы: GET/POST/PUT/DELETE `${apiUrl}/device-types`.
 */
@Injectable({ providedIn: 'root' })
export class DeviceTypeService {
  private store: DeviceType[] = structuredClone(MOCK_DEVICE_TYPES);
  private readonly currentUserId = 'u-1';

  list(scope: DeviceTypeScope = 'all', search = ''): Observable<DeviceType[]> {
    if (environment.useMocks) {
      const q = search.trim().toLowerCase();
      const result = this.store
        .filter((t) => (scope === 'mine' ? t.ownerId === this.currentUserId : true))
        .filter((t) => (q ? t.name.toLowerCase().includes(q) : true));
      return mockOk(result);
    }
    // TODO(.NET): this.http.get<DeviceType[]>(`${environment.apiUrl}/device-types`, { params: { scope, search } })
    throw new Error('API не подключён');
  }

  getById(id: string): Observable<DeviceType | undefined> {
    return mockOk(this.store.find((t) => t.id === id));
  }

  create(payload: DeviceTypePayload): Observable<DeviceType> {
    const created: DeviceType = {
      id: genId('t'),
      name: payload.name,
      characteristics: payload.characteristics,
      ownerId: this.currentUserId,
      deviceCount: 0,
    };
    this.store = [created, ...this.store];
    return mockOk(created);
  }

  update(id: string, payload: DeviceTypePayload): Observable<DeviceType> {
    this.store = this.store.map((t) =>
      t.id === id ? { ...t, name: payload.name, characteristics: payload.characteristics } : t,
    );
    return mockOk(this.store.find((t) => t.id === id)!);
  }

  remove(id: string): Observable<void> {
    this.store = this.store.filter((t) => t.id !== id);
    return mockOk(undefined as void);
  }
}
