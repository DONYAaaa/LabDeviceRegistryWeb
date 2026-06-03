/** Новость для блока новостей на главной. */
export interface NewsItem {
  id: string;
  title: string;
  date: string;     // ISO-строка
  author: string;
}
