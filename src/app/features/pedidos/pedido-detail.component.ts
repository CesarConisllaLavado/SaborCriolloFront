import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { EstadoPedido, puedePasarA } from '../../core/models/enums.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { ProductoResponse } from '../../core/models/producto.model';
import { PedidosService } from '../../core/services/pedidos.service';
import { ProductosService } from '../../core/services/productos.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { estacionLabel, estadoPedidoBadge, turnoLabel } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-pedido-detail',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    StatusBadgeComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent
  ],
  templateUrl: './pedido-detail.component.html',
  styleUrl: './pedido-detail.component.scss'
})
export class PedidoDetailComponent implements OnInit {
  private readonly pedidosService = inject(PedidosService);
  private readonly productosService = inject(ProductosService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly id = input.required<string>();

  readonly pedido = signal<PedidoResponse | null>(null);
  readonly productosDisponibles = signal<ProductoResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);

  readonly addingItem = signal(false);
  readonly updatingState = signal(false);
  readonly confirmingCancel = signal(false);

  readonly isModifiable = computed(() => this.pedido()?.estado === 'RECIBIDO');
  readonly canServir = computed(() => {
    const p = this.pedido();
    return p !== null && puedePasarA(p.estado, 'SERVIDO');
  });
  readonly canCancelar = computed(() => {
    const p = this.pedido();
    return p !== null && puedePasarA(p.estado, 'CANCELADO');
  });

  readonly form = this.fb.nonNullable.group({
    idProducto: [0, [Validators.required, Validators.min(1)]],
    cantidad: [1, [Validators.required, Validators.min(1)]],
    observacion: ['', [Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    const idNum = Number(this.id());
    if (!Number.isFinite(idNum) || idNum <= 0) {
      this.errorMsg.set('Identificador de pedido inválido.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    forkJoin({
      pedido: this.pedidosService.obtener(idNum),
      productos: this.productosService.listar(true)
    }).subscribe({
      next: ({ pedido, productos }) => {
        this.pedido.set(pedido);
        this.productosDisponibles.set(productos);
        if (productos.length > 0 && this.form.controls.idProducto.value === 0) {
          this.form.patchValue({ idProducto: productos[0].idProducto });
        }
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

  estacion(e: ProductoResponse['estacion']) {
    return estacionLabel(e);
  }

  ajustarCantidad(delta: number): void {
    const actual = this.form.controls.cantidad.value;
    const next = Math.max(1, actual + delta);
    this.form.patchValue({ cantidad: next });
  }

  agregarProducto(): void {
    const p = this.pedido();
    if (!p || this.form.invalid || this.addingItem()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.addingItem.set(true);

    this.pedidosService
      .agregarDetalle(p.idPedido, {
        idProducto: Number(raw.idProducto),
        cantidad: Number(raw.cantidad),
        observacion: raw.observacion.trim() || null
      })
      .subscribe({
        next: (updated) => {
          this.pedido.set(updated);
          this.addingItem.set(false);
          this.form.patchValue({ cantidad: 1, observacion: '' });
          this.toast.success('Producto agregado al pedido');
        },
        error: (err: NormalizedHttpError) => {
          this.addingItem.set(false);
          this.toast.error(err.message);
        }
      });
  }

  marcarServido(): void {
    this.cambiarEstado('SERVIDO', 'Pedido marcado como servido');
  }

  solicitarCancelacion(): void {
    this.confirmingCancel.set(true);
  }

  abortarCancelacion(): void {
    this.confirmingCancel.set(false);
  }

  confirmarCancelacion(): void {
    this.cambiarEstado('CANCELADO', 'Pedido cancelado y mesa liberada');
  }

  private cambiarEstado(estado: EstadoPedido, successText: string): void {
    const p = this.pedido();
    if (!p || this.updatingState()) {
      return;
    }

    this.updatingState.set(true);
    this.pedidosService.cambiarEstado(p.idPedido, { estado }).subscribe({
      next: (updated) => {
        this.pedido.set(updated);
        this.updatingState.set(false);
        this.confirmingCancel.set(false);
        this.toast.success(successText);
      },
      error: (err: NormalizedHttpError) => {
        this.updatingState.set(false);
        this.toast.error(err.message);
      }
    });
  }
}
