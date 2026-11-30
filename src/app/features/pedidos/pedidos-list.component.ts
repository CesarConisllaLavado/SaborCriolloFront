import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { ESTADO_PEDIDO_LABELS, EstadoPedido } from '../../core/models/enums.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { PedidosService } from '../../core/services/pedidos.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { estadoPedidoBadge, turnoLabel } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-pedidos-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './pedidos-list.component.html',
  styleUrl: './pedidos-list.component.scss'
})
export class PedidosListComponent implements OnInit {
  private readonly pedidosService = inject(PedidosService);

  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);
  readonly filtroEstado = signal<EstadoPedido | 'TODOS'>('TODOS');

  readonly estados: ReadonlyArray<{ value: EstadoPedido | 'TODOS'; label: string }> = [
    { value: 'TODOS', label: 'Todos' },
    { value: 'RECIBIDO', label: ESTADO_PEDIDO_LABELS.RECIBIDO },
    { value: 'EN_PREPARACION', label: ESTADO_PEDIDO_LABELS.EN_PREPARACION },
    { value: 'LISTO', label: ESTADO_PEDIDO_LABELS.LISTO },
    { value: 'SERVIDO', label: ESTADO_PEDIDO_LABELS.SERVIDO },
    { value: 'PAGADO', label: ESTADO_PEDIDO_LABELS.PAGADO },
    { value: 'CANCELADO', label: ESTADO_PEDIDO_LABELS.CANCELADO }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  filtrar(estado: EstadoPedido | 'TODOS'): void {
    this.filtroEstado.set(estado);
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.errorMsg.set(null);
    const estado = this.filtroEstado() === 'TODOS' ? undefined : (this.filtroEstado() as EstadoPedido);

    this.pedidosService.listar(estado).subscribe({
      next: (data) => {
        this.pedidos.set(data);
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  badge(estado: EstadoPedido) {
    return estadoPedidoBadge(estado);
  }

  turno(t: PedidoResponse['turno']) {
    return turnoLabel(t);
  }
}
