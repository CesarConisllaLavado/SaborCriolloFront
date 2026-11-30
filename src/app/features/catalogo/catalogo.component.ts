import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NormalizedHttpError } from '../../core/interceptors/http-error.interceptor';
import { CATEGORIAS_BASE, ESTACION_LABELS, Estacion } from '../../core/models/enums.model';
import { ProductoResponse } from '../../core/models/producto.model';
import { AuthService } from '../../core/services/auth.service';
import { ProductosService } from '../../core/services/productos.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { estacionLabel } from '../../shared/utils/badge-helpers';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss'
})
export class CatalogoComponent implements OnInit {
  private readonly productosService = inject(ProductosService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly productos = signal<ProductoResponse[]>([]);
  readonly soloDisponibles = signal(false);
  readonly loading = signal(true);
  readonly errorMsg = signal<string | null>(null);

  readonly showForm = signal(false);
  readonly creating = signal(false);
  readonly togglingIds = signal<Set<number>>(new Set());

  readonly isAdmin = computed(() => this.auth.hasRole('ADMINISTRADOR'));
  readonly categoriasBase = CATEGORIAS_BASE;
  readonly estaciones: ReadonlyArray<{ value: Estacion; label: string }> = [
    { value: 'ENTRADAS', label: ESTACION_LABELS.ENTRADAS },
    { value: 'FONDOS', label: ESTACION_LABELS.FONDOS },
    { value: 'POSTRES_BEBIDAS', label: ESTACION_LABELS.POSTRES_BEBIDAS }
  ];

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(255)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    estacion: ['FONDOS' as Estacion, [Validators.required]],
    idCategoria: [2, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    this.productosService.listar(this.soloDisponibles()).subscribe({
      next: (data) => {
        this.productos.set(data);
        this.loading.set(false);
      },
      error: (err: NormalizedHttpError) => {
        this.loading.set(false);
        this.errorMsg.set(err.message);
      }
    });
  }

  toggleFiltroDisponibles(): void {
    this.soloDisponibles.update((v) => !v);
    this.cargar();
  }

  estacion(e: Estacion): string {
    return estacionLabel(e);
  }

  isToggling(idProducto: number): boolean {
    return this.togglingIds().has(idProducto);
  }

  cambiarDisponibilidad(prod: ProductoResponse): void {
    if (!this.isAdmin() || this.isToggling(prod.idProducto)) {
      return;
    }

    this.setToggling(prod.idProducto, true);
    this.productosService.cambiarDisponibilidad(prod.idProducto, !prod.disponible).subscribe({
      next: (updated) => {
        this.productos.update((list) =>
          list
            .map((p) => (p.idProducto === updated.idProducto ? updated : p))
            .filter((p) => !this.soloDisponibles() || p.disponible)
        );
        this.setToggling(prod.idProducto, false);
        this.toast.success(
          `${updated.nombre} marcado como ${updated.disponible ? 'disponible' : 'no disponible'}`
        );
      },
      error: (err: NormalizedHttpError) => {
        this.setToggling(prod.idProducto, false);
        this.toast.error(err.message);
      }
    });
  }

  crearProducto(): void {
    if (!this.isAdmin() || this.form.invalid || this.creating()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.creating.set(true);

    this.productosService
      .crear({
        nombre: raw.nombre.trim(),
        descripcion: raw.descripcion.trim() || null,
        precio: Number(raw.precio),
        estacion: raw.estacion,
        idCategoria: Number(raw.idCategoria)
      })
      .subscribe({
        next: (created) => {
          this.creating.set(false);
          this.showForm.set(false);
          this.form.reset({
            nombre: '',
            descripcion: '',
            precio: 0,
            estacion: 'FONDOS',
            idCategoria: 2
          });
          this.productos.update((list) => [...list, created].sort((a, b) => a.nombre.localeCompare(b.nombre)));
          this.toast.success(`Producto "${created.nombre}" creado`);
        },
        error: (err: NormalizedHttpError) => {
          this.creating.set(false);
          this.toast.error(err.message);
        }
      });
  }

  private setToggling(id: number, active: boolean): void {
    this.togglingIds.update((set) => {
      const next = new Set(set);
      if (active) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }
}
