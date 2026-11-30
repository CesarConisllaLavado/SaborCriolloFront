import { Estacion } from './enums.model';

export interface ProductoRequest {
  nombre: string;
  descripcion?: string | null;
  precio: number;
  estacion: Estacion;
  idCategoria: number;
}

export interface ProductoResponse {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  estacion: Estacion;
  categoria: string;
  disponible: boolean;
}

export interface DisponibilidadRequest {
  disponible: boolean;
}
