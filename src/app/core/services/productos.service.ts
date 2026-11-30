import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { DisponibilidadRequest, ProductoRequest, ProductoResponse } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/productos`;

  listar(soloDisponibles = false) {
    const params = new HttpParams().set('soloDisponibles', String(soloDisponibles));
    return this.http.get<ProductoResponse[]>(this.baseUrl, { params });
  }

  crear(request: ProductoRequest) {
    return this.http.post<ProductoResponse>(this.baseUrl, request);
  }

  cambiarDisponibilidad(idProducto: number, disponible: boolean) {
    const body: DisponibilidadRequest = { disponible };
    return this.http.patch<ProductoResponse>(`${this.baseUrl}/${idProducto}/disponibilidad`, body);
  }
}
