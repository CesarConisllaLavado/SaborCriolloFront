export type RolUsuario = 'MESERO' | 'COCINERO' | 'CAJERO' | 'ADMINISTRADOR';

export type Estacion = 'ENTRADAS' | 'FONDOS' | 'POSTRES_BEBIDAS';

export type EstadoMesa = 'LIBRE' | 'OCUPADA';

export type EstadoPedido =
  | 'RECIBIDO'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'SERVIDO'
  | 'PAGADO'
  | 'CANCELADO';

export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';

export type Turno = 'MANANA' | 'TARDE' | 'NOCHE';

export const ESTACION_LABELS: Record<Estacion, string> = {
  ENTRADAS: 'Entradas',
  FONDOS: 'Platos de fondo',
  POSTRES_BEBIDAS: 'Postres y bebidas'
};

export const ESTADO_PEDIDO_LABELS: Record<EstadoPedido, string> = {
  RECIBIDO: 'Recibido',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo',
  SERVIDO: 'Servido',
  PAGADO: 'Pagado',
  CANCELADO: 'Cancelado'
};

export const ESTADO_MESA_LABELS: Record<EstadoMesa, string> = {
  LIBRE: 'Libre',
  OCUPADA: 'Ocupada'
};

export const METODO_PAGO_LABELS: Record<MetodoPago, string> = {
  EFECTIVO: 'Efectivo',
  TARJETA: 'Tarjeta',
  YAPE_PLIN: 'Yape / Plin'
};

export const TURNO_LABELS: Record<Turno, string> = {
  MANANA: 'Mañana',
  TARDE: 'Tarde',
  NOCHE: 'Noche'
};

export const ROL_LABELS: Record<RolUsuario, string> = {
  MESERO: 'Mesero',
  COCINERO: 'Cocinero',
  CAJERO: 'Cajero',
  ADMINISTRADOR: 'Administrador'
};

/**
 * Categorías sembradas por defecto en DataSeeder / seed.sql.
 * El backend no expone GET /api/categorias, por lo que se proveen como referencia.
 */
export const CATEGORIAS_BASE: ReadonlyArray<{ idCategoria: number; nombre: string }> = [
  { idCategoria: 1, nombre: 'Entradas' },
  { idCategoria: 2, nombre: 'Platos de fondo' },
  { idCategoria: 3, nombre: 'Postres' },
  { idCategoria: 4, nombre: 'Bebidas' }
];

/** Réplica de EstadoPedido.puedePasarA() del backend. */
export function puedePasarA(actual: EstadoPedido, destino: EstadoPedido): boolean {
  switch (actual) {
    case 'RECIBIDO':
      return destino === 'EN_PREPARACION' || destino === 'CANCELADO';
    case 'EN_PREPARACION':
      return destino === 'LISTO' || destino === 'CANCELADO';
    case 'LISTO':
      return destino === 'SERVIDO';
    case 'SERVIDO':
      return destino === 'PAGADO';
    case 'PAGADO':
    case 'CANCELADO':
      return false;
  }
}
