import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

/** Имитация успешного ответа API с задержкой сети. */
export function mockOk<T>(data: T): Observable<T> {
  return of(structuredClone(data)).pipe(delay(environment.mockLatencyMs));
}

/** Имитация ошибки API. */
export function mockError(status: number, message: string): Observable<never> {
  return throwError(() => ({ status, message })).pipe(delay(environment.mockLatencyMs)) as Observable<never>;
}

/** Генератор простых id для мок-режима. */
export function genId(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
