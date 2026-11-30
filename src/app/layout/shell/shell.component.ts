import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RolUsuario } from '../../core/models/enums.model';
import { AuthService } from '../../core/services/auth.service';
import { rolLabel } from '../../shared/utils/badge-helpers';

interface NavItem {
  label: string;
  route: string;
  roles: RolUsuario[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Mesas', route: '/mesas', roles: ['MESERO', 'ADMINISTRADOR', 'CAJERO', 'COCINERO'] },
  { label: 'Pedidos', route: '/pedidos', roles: ['MESERO', 'COCINERO', 'CAJERO', 'ADMINISTRADOR'] },
  { label: 'Cocina', route: '/cocina', roles: ['COCINERO', 'MESERO', 'ADMINISTRADOR'] },
  { label: 'Caja', route: '/caja', roles: ['CAJERO', 'ADMINISTRADOR'] },
  { label: 'Catálogo', route: '/catalogo', roles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'] },
  { label: 'Inventario', route: '/inventario', roles: ['ADMINISTRADOR', 'COCINERO'] },
  { label: 'Reportes', route: '/reportes', roles: ['ADMINISTRADOR', 'CAJERO'] }
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.currentUser;
  readonly mobileNavOpen = signal(false);

  readonly navItems = computed(() => {
    const current = this.user();
    if (!current) {
      return [];
    }
    return NAV_ITEMS.filter((item) => item.roles.includes(current.rol));
  });

  readonly userRoleLabel = computed(() => {
    const current = this.user();
    return current ? rolLabel(current.rol) : '';
  });

  toggleMobileNav(): void {
    this.mobileNavOpen.update((open) => !open);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
