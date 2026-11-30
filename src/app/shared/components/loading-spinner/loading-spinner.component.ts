import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="loading-box" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <span>{{ message() }}</span>
    </div>
  `,
  styles: `
    .loading-box {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 2rem 1rem;
      color: var(--sc-text-muted);
      font-size: 0.95rem;
    }
    .spinner {
      width: 22px;
      height: 22px;
      border: 3px solid var(--sc-border);
      border-top-color: var(--sc-primary);
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `
})
export class LoadingSpinnerComponent {
  readonly message = input('Cargando información...');
}
