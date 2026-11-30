import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { InsumoResponse, ReposicionRequest } from '../models/insumo.model';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/insumos`;

  listar() {
    return this.http.get<InsumoResponse[]>(this.baseUrl);
  }

  reponer(idInsumo: number, cantidad: number) {
    const body: ReposicionRequest = { cantidad };
    return this.http.post<InsumoResponse>(`${this.baseUrl}/${idInsumo}/reposicion`, body);
  }
}
