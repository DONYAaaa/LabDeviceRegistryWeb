/** Пользователь системы. */
export interface User {
  id: string;
  login: string;
  displayName: string;
  role: 'employee' | 'admin';
}

/** Тело запроса на вход. */
export interface LoginRequest {
  login: string;
  password: string;
}

/** Ответ авторизации (как ожидаем от .NET). */
export interface AuthResponse {
  token: string;
  user: User;
}
