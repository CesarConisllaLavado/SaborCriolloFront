import { Turno } from './enums.model';

export interface VentaResumenDto {
  turno: Turno;
  producto: string;
  unidadesVendidas: number;
  montoVendido: number;
}

export interface ApiError {
  estado: number;
  mensaje: string;
  fecha: string;
}
