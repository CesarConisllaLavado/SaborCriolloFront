import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { MesaResponse } from '../../core/models/mesa.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { AuthService } from '../../core/services/auth.service';
import { MesasService } from '../../core/services/mesas.service';
import { PedidosService } from '../../core/services/pedidos.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { estadoMesaBadge, estadoPedidoBadge } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-mesas',
  standalone: true,
  imports: [CurrencyPipe, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './mesas.component.html',
  styleUrl: './mesas.component.scss'
})
export class MesasComponent implements OnInit {
  private readonly mesasService = inject(MesasService);
  private readonly pedidosService = inject(PedidosService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly mesas = signal<MesaResponse[]>([]);
  readonly pedidosActivos = signal<Map<number, PedidoResponse>>(new Map());
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);

  readonly selectedMesa = signal<MesaResponse | null>(null);
  readonly creating = signal(false);

  readonly isMesero = computed(() => this.auth.hasRole('MESERO'));
  readonly libresCount = computed(() => this.mesas().filter((m) => m.estado === 'LIBRE').length);
  readonly ocupadasCount = computed(() => this.mesas().filter((m) => m.estado === 'OCUPADA').length);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    forkJoin({
      mesas: this.mesasService.listar(),
      pedidos: this.pedidosService.listar()
    }).subscribe({
      next: ({ mesas, pedidos }) => {
        this.mesas.set(mesas);
        const activos = new Map<number, PedidoResponse>();
        for (const p of pedidos) {
          if (p.estado !== 'PAGADO' && p.estado !== 'CANCELADO' && !activos.has(p.numeroMesa)) {
            activos.set(p.numeroMesa, p);
          }
        }
        this.pedidosActivos.set(activos);
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  mesaBadge(mesa: MesaResponse) {
    return estadoMesaBadge(mesa.estado);
  }

  pedidoBadge(pedido: PedidoResponse) {
    return estadoPedidoBadge(pedido.estado);
  }

  pedidoDeMesa(numeroMesa: number): PedidoResponse | undefined {
    return this.pedidosActivos().get(numeroMesa);
  }

  onSelectMesa(mesa: MesaResponse): void {
    if (mesa.estado === 'OCUPADA') {
      const activo = this.pedidoDeMesa(mesa.numero);
      if (activo) {
        this.router.navigate(['/pedidos', activo.idPedido]);
      } else {
        this.toast.info(`La mesa ${mesa.numero} figura ocupada, consulta la lista de pedidos.`);
        this.router.navigate(['/pedidos']);
      }
      return;
    }
    this.selectedMesa.set(mesa);
  }

  cancelarSeleccion(): void {
    this.selectedMesa.set(null);
  }

  abrirPedido(): void {
    const mesa = this.selectedMesa();
    const user = this.auth.currentUser();
    if (!mesa || !user || this.creating()) {
      return;
    }

    if (!this.isMesero()) {
      this.toast.error('Solo un usuario con rol MESERO puede abrir pedidos.');
      return;
    }

    this.creating.set(true);
    this.pedidosService.crear({ idMesa: mesa.idMesa, idMesero: user.idUsuario }).subscribe({
      next: (pedido) => {
        this.creating.set(false);
        this.selectedMesa.set(null);
        this.toast.success(`Pedido #${pedido.idPedido} abierto en Mesa ${pedido.numeroMesa}`);
        this.router.navigate(['/pedidos', pedido.idPedido]);
      },
      error: (err: NormalizedHttpError) => {
        this.creating.set(false);
        this.toast.error(err.message);
      }
    });
  }
}
