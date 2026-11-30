import { EstadoPedido, MetodoPago, Turno } from './enums.model';

export interface PedidoCreateRequest {
  idMesa: number;
  idMesero: number;
  idCliente?: number | null;
}

export interface DetalleRequest {
  idProducto: number;
  cantidad: number;
  observacion?: string | null;
}

export interface DetalleResponse {
  idDetalle: number;
  producto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observacion: string | null;
}

export interface PedidoResponse {
  idPedido: number;
  numeroMesa: number;
  mesero: string;
  cliente: string | null;
  fechaHora: string;
  estado: EstadoPedido;
  turno: Turno;
  total: number;
  detalles: DetalleResponse[];
}

export interface EstadoRequest {
  estado: EstadoPedido;
}

export interface AvanceRequest {
  idCocinero: number;
}

export interface PagoRequest {
  idCajero: number;
  metodoPago: MetodoPago;
}

export interface PagoResponse {
  idPago: number;
  idPedido: number;
  metodoPago: MetodoPago;
  monto: number;
  fechaHora: string;
}
