import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast--' + toast.type">
          <span class="toast__text">{{ toast.text }}</span>
          <button
            type="button"
            class="toast__close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      right: 1rem;
      bottom: 1rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: min(400px, calc(100vw - 2rem));
    }
    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-radius: var(--sc-radius-sm);
      box-shadow: 0 6px 20px rgba(42, 33, 27, 0.16);
      font-size: 0.9rem;
      font-weight: 500;
      border: 1px solid transparent;
    }
    .toast--success {
      background: var(--sc-success);
      color: #ffffff;
    }
    .toast--error {
      background: var(--sc-danger);
      color: #ffffff;
    }
    .toast--info {
      background: var(--sc-text);
      color: #ffffff;
    }
    .toast__close {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 0.95rem;
      padding: 0.15rem 0.3rem;
      opacity: 0.85;
    }
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
