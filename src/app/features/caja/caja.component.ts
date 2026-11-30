import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { METODO_PAGO_LABELS, MetodoPago } from '../../core/models/enums.model';
import { PagoResponse, PedidoResponse } from '../../core/models/pedido.model';
import { AuthService } from '../../core/services/auth.service';
import { PedidosService } from '../../core/services/pedidos.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { turnoLabel } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './caja.component.html',
  styleUrl: './caja.component.scss'
})
export class CajaComponent implements OnInit {
  private readonly pedidosService = inject(PedidosService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly pedidosServidos = signal<PedidoResponse[]>([]);
  readonly selectedPedido = signal<PedidoResponse | null>(null);
  readonly metodoPago = signal<MetodoPago>('EFECTIVO');
  readonly pagoExitoso = signal<PagoResponse | null>(null);

  readonly loading = signal(true);
  readonly paying = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly isCajero = computed(() => this.auth.hasRole('CAJERO'));

  readonly metodos: ReadonlyArray<{ value: MetodoPago; label: string }> = [
    { value: 'EFECTIVO', label: METODO_PAGO_LABELS.EFECTIVO },
    { value: 'TARJETA', label: METODO_PAGO_LABELS.TARJETA },
    { value: 'YAPE_PLIN', label: METODO_PAGO_LABELS.YAPE_PLIN }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.errorMsg.set(null);
    const preselectedId = Number(this.route.snapshot.queryParamMap.get('pedidoId'));

    this.pedidosService.listar('SERVIDO').subscribe({
      next: (data) => {
        this.pedidosServidos.set(data);
        if (data.length > 0) {
          const match = data.find((p) => p.idPedido === preselectedId) ?? data[0];
          this.seleccionar(match);
        } else {
          this.selectedPedido.set(null);
        }
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  seleccionar(pedido: PedidoResponse): void {
    this.selectedPedido.set(pedido);
    this.pagoExitoso.set(null);
  }

  turno(t: PedidoResponse['turno']) {
    return turnoLabel(t);
  }

  metodoLabel(m: MetodoPago): string {
    return METODO_PAGO_LABELS[m];
  }

  cobrar(): void {
    const pedido = this.selectedPedido();
    const user = this.auth.currentUser();
    if (!pedido || !user || this.paying()) {
      return;
    }

    if (!this.isCajero()) {
      this.toast.error('Solo un usuario con rol CAJERO puede registrar pagos.');
      return;
    }

    this.paying.set(true);
    this.pedidosService
      .registrarPago(pedido.idPedido, {
        idCajero: user.idUsuario,
        metodoPago: this.metodoPago()
      })
      .subscribe({
        next: (pago) => {
          this.paying.set(false);
          this.pagoExitoso.set(pago);
          this.pedidosServidos.update((list) => list.filter((p) => p.idPedido !== pedido.idPedido));
          this.selectedPedido.set(null);
          this.toast.success(`Pago #${pago.idPago} registrado correctamente`);
        },
        error: (err: NormalizedHttpError) => {
          this.paying.set(false);
          this.toast.error(err.message);
        }
      });
  }
}
