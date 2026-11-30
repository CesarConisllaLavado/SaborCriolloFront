import { RolUsuario } from './enums.model';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  idUsuario: number;
  nombreCompleto: string;
  rol: RolUsuario;
}
