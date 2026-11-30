import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { EstadoPedido } from '../models/enums.model';
import {
  AvanceRequest,
  DetalleRequest,
  EstadoRequest,
  PagoRequest,
  PagoResponse,
  PedidoCreateRequest,
  PedidoResponse
} from '../models/pedido.model';

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pedidos`;

  listar(estado?: EstadoPedido) {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<PedidoResponse[]>(this.baseUrl, { params });
  }

  obtener(id: number) {
    return this.http.get<PedidoResponse>(`${this.baseUrl}/${id}`);
  }

  crear(request: PedidoCreateRequest) {
    return this.http.post<PedidoResponse>(this.baseUrl, request);
  }

  agregarDetalle(idPedido: number, request: DetalleRequest) {
    return this.http.post<PedidoResponse>(`${this.baseUrl}/${idPedido}/detalles`, request);
  }

  cambiarEstado(idPedido: number, request: EstadoRequest) {
    return this.http.patch<PedidoResponse>(`${this.baseUrl}/${idPedido}/estado`, request);
  }

  avanzarEnCocina(idPedido: number, request: AvanceRequest) {
    return this.http.post<PedidoResponse>(`${this.baseUrl}/${idPedido}/avanzar`, request);
  }

  registrarPago(idPedido: number, request: PagoRequest) {
    return this.http.post<PagoResponse>(`${this.baseUrl}/${idPedido}/pago`, request);
  }
}
