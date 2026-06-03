/**
 * Событие жизненного цикла устройства (правый таймлайн в карточке).
 * Это и есть «история версий / состояний» устройства.
 */
export interface TimelineEvent {
  id: string;
  date: string;       // ISO-строка
  status: string;     // «ОТПРАВЛЕН В ЛАБОРАТОРИЮ» и т.д.
  documentUrl?: string;
}
