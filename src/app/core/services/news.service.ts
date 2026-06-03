import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NewsItem } from '../models';
import { mockOk } from './mock.util';
import { MOCK_NEWS } from './mock-data';

/** Новости для главной. Реальный вызов: `${apiUrl}/news`. */
@Injectable({ providedIn: 'root' })
export class NewsService {
  list(): Observable<NewsItem[]> {
    return mockOk(MOCK_NEWS);
  }
}
