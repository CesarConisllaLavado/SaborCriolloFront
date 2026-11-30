import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { InsumoResponse } from '../../core/models/insumo.model';
import { InventarioService } from '../../core/services/inventario.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [DecimalPipe, FormsModule, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.scss'
})
export class InventarioComponent implements OnInit {
  private readonly inventarioService = inject(InventarioService);
  private readonly toast = inject(ToastService);

  readonly insumos = signal<InsumoResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);

  readonly activeRestockId = signal<number | null>(null);
  readonly restockQty = signal<number>(5);
  readonly restocking = signal(false);

  readonly bajoMinimoCount = computed(() => this.insumos().filter((i) => i.bajoMinimo).length);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    this.inventarioService.listar().subscribe({
      next: (data) => {
        this.insumos.set(data);
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  abrirReposicion(insumo: InsumoResponse): void {
    this.activeRestockId.set(insumo.idInsumo);
    this.restockQty.set(5);
  }

  cerrarReposicion(): void {
    this.activeRestockId.set(null);
  }

  confirmarReposicion(insumo: InsumoResponse): void {
    const qty = Number(this.restockQty());
    if (!Number.isFinite(qty) || qty <= 0 || this.restocking()) {
      this.toast.error('Ingresa una cantidad positiva para reponer.');
      return;
    }

    this.restocking.set(true);
    this.inventarioService.reponer(insumo.idInsumo, qty).subscribe({
      next: (updated) => {
        this.insumos.update((list) =>
          list.map((i) => (i.idInsumo === updated.idInsumo ? updated : i))
        );
        this.restocking.set(false);
        this.activeRestockId.set(null);
        this.toast.success(`Stock de ${updated.nombre} actualizado a ${updated.stockActual} ${updated.unidadMedida}`);
      },
      error: (err: NormalizedHttpError) => {
        this.restocking.set(false);
        this.toast.error(err.message);
      }
    });
  }
}
