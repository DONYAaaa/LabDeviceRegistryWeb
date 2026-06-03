import {
  DeviceType,
  Device,
  NewsItem,
  User,
} from '../models';

/** Текущий «залогиненный» пользователь для мок-режима. */
export const MOCK_CURRENT_USER: User = {
  id: 'u-1',
  login: 'examle_login',
  displayName: 'Сотрудник',
  role: 'admin',
};

export const MOCK_DEVICE_TYPES: DeviceType[] = [
  {
    id: 't-1',
    name: 'Контроллер',
    ownerId: 'u-1',
    deviceCount: 12,
    characteristics: [
      { id: 'c-len', name: 'Длина', unit: 'мм', kind: 'number' },
      { id: 'c-wid', name: 'Ширина', unit: 'мм', kind: 'number' },
      { id: 'c-hei', name: 'Высота', unit: 'мм', kind: 'number' },
      { id: 'c-mas', name: 'Вес', unit: 'г', kind: 'number' },
      { id: 'c-doc', name: 'Паспорт', kind: 'document' },
    ],
  },
  {
    id: 't-2',
    name: 'Сенсорный модуль',
    ownerId: 'u-2',
    deviceCount: 5,
    characteristics: [
      { id: 'c-len', name: 'Длина', unit: 'мм', kind: 'number' },
      { id: 'c-wid', name: 'Ширина', unit: 'мм', kind: 'number' },
      { id: 'c-doc', name: 'Паспорт', kind: 'document' },
    ],
  },
  {
    id: 't-3',
    name: 'Блок питания',
    ownerId: 'u-1',
    deviceCount: 8,
    characteristics: [
      { id: 'c-mas', name: 'Вес', unit: 'г', kind: 'number' },
      { id: 'c-doc', name: 'Паспорт', kind: 'document' },
    ],
  },
];

function makeDevice(typeId: string, n: number): Device {
  const num = String(n).padStart(4, '0');
  return {
    id: `d-${typeId}-${num}`,
    typeId,
    number: num,
    releaseDate: '2025-02-23',
    commissionDate: '2024-02-26',
    stateUpdatedDate: '2026-02-01',
    responsible: ['Иванов И.И.'],
    location: 'Лаборатория, стенд №3',
    photos: [],
    characteristics: [
      { defId: 'c-len', name: 'Длина', value: '100 мм' },
      { defId: 'c-wid', name: 'Ширина', value: '100 мм' },
      { defId: 'c-hei', name: 'Высота', value: '100 мм' },
      { defId: 'c-mas', name: 'Вес', value: '100 г' },
      { defId: 'c-doc', name: 'Паспорт', value: '', documentUrl: '#' },
    ],
    timeline: [
      { id: 'e-7', date: '2026-02-01', status: 'Отправлен в лабораторию' },
      { id: 'e-6', date: '2026-01-23', status: 'Получен акт неисправности', documentUrl: '#' },
      { id: 'e-5', date: '2024-02-26', status: 'Принят' },
      { id: 'e-4', date: '2024-02-23', status: 'Отправлен получателю', documentUrl: '#' },
      { id: 'e-3', date: '2024-02-17', status: 'Сборка' },
      { id: 'e-2', date: '2024-02-06', status: 'Закупка составных компонентов', documentUrl: '#' },
      { id: 'e-1', date: '2024-02-02', status: 'Подписание договора поставки', documentUrl: '#' },
    ],
  };
}

export const MOCK_DEVICES: Device[] = [
  ...Array.from({ length: 12 }, (_, i) => makeDevice('t-1', i + 1)),
  ...Array.from({ length: 5 }, (_, i) => makeDevice('t-2', i + 1)),
  ...Array.from({ length: 8 }, (_, i) => makeDevice('t-3', i + 1)),
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n-1',
    title: 'Отремонтированы устройства №001 и №002',
    date: '2026-02-02',
    author: 'Сотрудник',
  },
  {
    id: 'n-2',
    title: 'Созданы акты замены устройства №003',
    date: '2026-02-02',
    author: 'Сотрудник',
  },
];
