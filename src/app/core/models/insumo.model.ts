export interface InsumoResponse {
  idInsumo: number;
  nombre: string;
  unidadMedida: string;
  stockActual: number;
  stockMinimo: number;
  bajoMinimo: boolean;
}

export interface ReposicionRequest {
  cantidad: number;
}
