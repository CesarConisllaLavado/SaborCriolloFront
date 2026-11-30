import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { Turno } from '../../core/models/enums.model';
import { VentaResumenDto } from '../../core/models/reporte.model';
import { ReportesService } from '../../core/services/reportes.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { turnoLabel } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.scss'
})
export class ReportesComponent implements OnInit {
  private readonly reportesService = inject(ReportesService);
  private readonly fb = inject(FormBuilder);

  readonly filas = signal<VentaResumenDto[]>([]);
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    desde: [this.firstDayOfMonth(), [Validators.required]],
    hasta: [this.todayIso(), [Validators.required]]
  });

  readonly totalUnidades = computed(() =>
    this.filas().reduce((acc, row) => acc + row.unidadesVendidas, 0)
  );

  readonly totalMonto = computed(() =>
    this.filas().reduce((acc, row) => acc + Number(row.montoVendido), 0)
  );

  readonly resumenPorTurno = computed(() => {
    const map = new Map<Turno, { turno: Turno; unidades: number; monto: number }>();
    for (const row of this.filas()) {
      const current = map.get(row.turno) ?? { turno: row.turno, unidades: 0, monto: 0 };
      current.unidades += row.unidadesVendidas;
      current.monto += Number(row.montoVendido);
      map.set(row.turno, current);
    }
    return Array.from(map.values());
  });

  ngOnInit(): void {
    this.consultar();
  }

  consultar(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const { desde, hasta } = this.form.getRawValue();
    if (desde > hasta) {
      this.errorMsg.set('La fecha inicial no puede ser posterior a la fecha final.');
      return;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    this.reportesService.ventas(desde, hasta).subscribe({
      next: (data) => {
        this.filas.set(data);
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  turno(t: Turno): string {
    return turnoLabel(t);
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private firstDayOfMonth(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  }
}
