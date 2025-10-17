// app.routes.ts
import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MetaProteicaComponent } from './meta-proteica/meta-proteica.component';
import { PesoMetaComponent } from './peso-meta/peso-meta.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard/meta-proteica',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      {
        path: 'meta-proteica',
        component: MetaProteicaComponent
      },
      {
        path: 'peso-meta',
        component: PesoMetaComponent
      },
      {
        path: '',
        redirectTo: 'meta-proteica',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard/meta-proteica'
  }
];