import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { RolUsuario } from '../models/enums.model';

const SESSION_KEY = 'sc_session_user';
const LOGIN_TIMEOUT_MS = 20000;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly _currentUser = signal<LoginResponse | null>(this.loadStoredUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  login(credentials: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials).pipe(
      timeout(LOGIN_TIMEOUT_MS),
      tap((user) => {
        this._currentUser.set(user);
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
      })
    );
  }

  logout(): void {
    this._currentUser.set(null);
    sessionStorage.removeItem(SESSION_KEY);
  }

  hasRole(...roles: RolUsuario[]): boolean {
    const user = this._currentUser();
    return user !== null && roles.includes(user.rol);
  }

  defaultRouteForRole(rol: RolUsuario): string {
    switch (rol) {
      case 'MESERO':
        return '/mesas';
      case 'COCINERO':
        return '/cocina';
      case 'CAJERO':
        return '/caja';
      case 'ADMINISTRADOR':
        return '/reportes';
    }
  }

  private loadStoredUser(): LoginResponse | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as LoginResponse) : null;
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }
}
