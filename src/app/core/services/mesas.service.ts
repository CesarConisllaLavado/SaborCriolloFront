import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { MesaResponse } from '../models/mesa.model';

@Injectable({ providedIn: 'root' })
export class MesasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/mesas`;

  listar() {
    return this.http.get<MesaResponse[]>(this.baseUrl);
  }
}
