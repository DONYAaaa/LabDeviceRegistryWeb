import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      {
        path: 'home',
        loadComponent: () =>
          import('./features/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'types',
        loadComponent: () =>
          import('./features/device-types/device-types.component').then(
            (m) => m.DeviceTypesComponent,
          ),
      },
      {
        // устройства конкретного типа
        path: 'types/:typeId/devices',
        loadComponent: () =>
          import('./features/devices/devices.component').then((m) => m.DevicesComponent),
      },
      {
        // карточка устройства
        path: 'devices/:deviceId',
        loadComponent: () =>
          import('./features/device-card/device-card.component').then(
            (m) => m.DeviceCardComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
