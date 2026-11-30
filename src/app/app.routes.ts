import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { CajaComponent } from './features/caja/caja.component';
import { CatalogoComponent } from './features/catalogo/catalogo.component';
import { CocinaComponent } from './features/cocina/cocina.component';
import { InventarioComponent } from './features/inventario/inventario.component';
import { LoginComponent } from './features/login/login.component';
import { MesasComponent } from './features/mesas/mesas.component';
import { PedidoDetailComponent } from './features/pedidos/pedido-detail.component';
import { PedidosListComponent } from './features/pedidos/pedidos-list.component';
import { ReportesComponent } from './features/reportes/reportes.component';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'mesas' },
      { path: 'mesas', component: MesasComponent },
      { path: 'pedidos', component: PedidosListComponent },
      { path: 'pedidos/:id', component: PedidoDetailComponent },
      { path: 'cocina', component: CocinaComponent },
      { path: 'caja', component: CajaComponent },
      { path: 'catalogo', component: CatalogoComponent },
      { path: 'inventario', component: InventarioComponent },
      { path: 'reportes', component: ReportesComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
