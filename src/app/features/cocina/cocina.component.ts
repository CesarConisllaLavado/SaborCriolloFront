import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { EstadoPedido, puedePasarA } from '../../core/models/enums.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { AuthService } from '../../core/services/auth.service';
import { PedidosService } from '../../core/services/pedidos.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { estadoPedidoBadge, turnoLabel } from '../../shared/utils/badge-helpers';

const POLLING_MS = 15000;

@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [DatePipe, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './cocina.component.html',
  styleUrl: './cocina.component.scss'
})
export class CocinaComponent implements OnInit, OnDestroy {
  private readonly pedidosService = inject(PedidosService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);
  readonly autoRefresh = signal(true);
  readonly processingIds = signal<Set<number>>(new Set());
  readonly confirmCancelId = signal<number | null>(null);

  readonly isCocinero = computed(() => this.auth.hasRole('COCINERO'));

  readonly pedidosCocina = computed(() =>
    this.pedidos().filter(
      (p) => p.estado === 'RECIBIDO' || p.estado === 'EN_PREPARACION' || p.estado === 'LISTO'
    )
  );

  private pollHandle: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.cargar(false);
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  toggleAutoRefresh(): void {
    const next = !this.autoRefresh();
    this.autoRefresh.set(next);
    if (next) {
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  cargar(silent = false): void {
    if (!silent) {
      this.loading.set(true);
    }
    this.errorMsg.set(null);

    this.pedidosService.listar().subscribe({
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

  isProcessing(idPedido: number): boolean {
    return this.processingIds().has(idPedido);
  }

  badge(estado: EstadoPedido) {
    return estadoPedidoBadge(estado);
  }

  turno(t: PedidoResponse['turno']) {
    return turnoLabel(t);
  }

  puedeAvanzar(pedido: PedidoResponse): boolean {
    return pedido.estado === 'RECIBIDO' || pedido.estado === 'EN_PREPARACION';
  }

  puedeServir(pedido: PedidoResponse): boolean {
    return puedePasarA(pedido.estado, 'SERVIDO');
  }

  puedeCancelar(pedido: PedidoResponse): boolean {
    return puedePasarA(pedido.estado, 'CANCELADO');
  }

  avanzar(pedido: PedidoResponse): void {
    const user = this.auth.currentUser();
    if (!user || this.isProcessing(pedido.idPedido)) {
      return;
    }
    if (!this.isCocinero()) {
      this.toast.error('Solo un usuario con rol COCINERO puede avanzar pedidos en cocina.');
      return;
    }

    this.setProcessing(pedido.idPedido, true);
    this.pedidosService.avanzarEnCocina(pedido.idPedido, { idCocinero: user.idUsuario }).subscribe({
      next: (updated) => {
        this.replacePedido(updated);
        this.setProcessing(pedido.idPedido, false);
        this.toast.success(`Pedido #${updated.idPedido} pasó a ${estadoPedidoBadge(updated.estado).label}`);
      },
      error: (err: NormalizedHttpError) => {
        this.setProcessing(pedido.idPedido, false);
        this.toast.error(err.message);
      }
    });
  }

  marcarServido(pedido: PedidoResponse): void {
    if (this.isProcessing(pedido.idPedido)) {
      return;
    }
    this.setProcessing(pedido.idPedido, true);
    this.pedidosService.cambiarEstado(pedido.idPedido, { estado: 'SERVIDO' }).subscribe({
      next: (updated) => {
        this.replacePedido(updated);
        this.setProcessing(pedido.idPedido, false);
        this.toast.success(`Pedido #${updated.idPedido} marcado como Servido`);
      },
      error: (err: NormalizedHttpError) => {
        this.setProcessing(pedido.idPedido, false);
        this.toast.error(err.message);
      }
    });
  }

  confirmarCancelacion(pedido: PedidoResponse): void {
    if (this.isProcessing(pedido.idPedido)) {
      return;
    }
    this.setProcessing(pedido.idPedido, true);
    this.pedidosService.cambiarEstado(pedido.idPedido, { estado: 'CANCELADO' }).subscribe({
      next: (updated) => {
        this.replacePedido(updated);
        this.confirmCancelId.set(null);
        this.setProcessing(pedido.idPedido, false);
        this.toast.success(`Pedido #${updated.idPedido} cancelado`);
      },
      error: (err: NormalizedHttpError) => {
        this.setProcessing(pedido.idPedido, false);
        this.toast.error(err.message);
      }
    });
  }

  private replacePedido(updated: PedidoResponse): void {
    this.pedidos.update((list) =>
      list.map((item) => (item.idPedido === updated.idPedido ? updated : item))
    );
  }

  private setProcessing(idPedido: number, active: boolean): void {
    this.processingIds.update((set) => {
      const next = new Set(set);
      if (active) {
        next.add(idPedido);
      } else {
        next.delete(idPedido);
      }
      return next;
    });
  }

  private startPolling(): void {
    this.stopPolling();
    this.pollHandle = setInterval(() => {
      if (this.autoRefresh()) {
        this.cargar(true);
      }
    }, POLLING_MS);
  }

  private stopPolling(): void {
    if (this.pollHandle) {
      clearInterval(this.pollHandle);
      this.pollHandle = null;
    }
  }
}
