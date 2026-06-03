import { Injectable, computed, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, User } from '../models';
import { mockError, mockOk } from './mock.util';
import { MOCK_CURRENT_USER } from './mock-data';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'uu_token';
const USER_KEY = 'uu_user';

/**
 * Сервис авторизации.
 * Сейчас работает на моках. Когда появится .NET — заменить тела
 * методов на вызовы HttpClient к environment.apiUrl + '/auth/...'.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  // Состояние через signals
  private readonly _user = signal<User | null>(this.restoreUser());
  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  login(payload: LoginRequest): Observable<AuthResponse> {
    if (environment.useMocks) {
      // Простейшая мок-проверка: любой непустой логин/пароль проходит.
      if (!payload.login.trim() || !payload.password.trim()) {
        return mockError(401, 'Введите логин и пароль');
      }
      const response: AuthResponse = {
        token: 'mock-jwt-token',
        user: { ...MOCK_CURRENT_USER, login: payload.login },
      };
      return mockOk(response).pipe(tap((r) => this.persist(r)));
    }
    // TODO(.NET): return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload)
    //   .pipe(tap((r) => this.persist(r)));
    throw new Error('Реальный API ещё не подключён');
  }

  logout(): void {
    this._user.set(null);
    this._token.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  getToken(): string | null {
    return this._token();
  }

  private persist(r: AuthResponse): void {
    this._token.set(r.token);
    this._user.set(r.user);
    localStorage.setItem(TOKEN_KEY, r.token);
    localStorage.setItem(USER_KEY, JSON.stringify(r.user));
  }

  private restoreUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
