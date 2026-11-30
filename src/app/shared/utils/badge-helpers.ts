import {
  ESTADO_MESA_LABELS,
  ESTADO_PEDIDO_LABELS,
  ESTACION_LABELS,
  EstadoMesa,
  EstadoPedido,
  Estacion,
  ROL_LABELS,
  RolUsuario,
  TURNO_LABELS,
  Turno
} from '../../core/models/enums.model';
import { BadgeTone } from '../components/status-badge/status-badge.component';

export function estadoPedidoBadge(estado: EstadoPedido): { label: string; tone: BadgeTone } {
  const label = ESTADO_PEDIDO_LABELS[estado];
  switch (estado) {
    case 'RECIBIDO':
      return { label, tone: 'primary' };
    case 'EN_PREPARACION':
      return { label, tone: 'warning' };
    case 'LISTO':
      return { label, tone: 'info' };
    case 'SERVIDO':
      return { label, tone: 'success' };
    case 'PAGADO':
      return { label, tone: 'success' };
    case 'CANCELADO':
      return { label, tone: 'danger' };
  }
}

export function estadoMesaBadge(estado: EstadoMesa): { label: string; tone: BadgeTone } {
  return {
    label: ESTADO_MESA_LABELS[estado],
    tone: estado === 'LIBRE' ? 'success' : 'primary'
  };
}

export function estacionLabel(estacion: Estacion): string {
  return ESTACION_LABELS[estacion];
}

export function turnoLabel(turno: Turno): string {
  return TURNO_LABELS[turno];
}

export function rolLabel(rol: RolUsuario): string {
  return ROL_LABELS[rol];
}
