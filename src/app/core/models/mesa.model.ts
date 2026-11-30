import { EstadoMesa } from './enums.model';

export interface MesaResponse {
  idMesa: number;
  numero: number;
  capacidad: number;
  estado: EstadoMesa;
}
