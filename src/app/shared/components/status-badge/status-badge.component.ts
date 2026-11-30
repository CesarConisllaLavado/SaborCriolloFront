import { Component, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge badge--' + tone()">{{ label() }}</span>`,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }
    .badge--neutral { background: var(--sc-surface-alt); color: var(--sc-text-muted); }
    .badge--success { background: var(--sc-success-soft); color: var(--sc-success); }
    .badge--warning { background: var(--sc-warning-soft); color: var(--sc-warning); }
    .badge--danger  { background: var(--sc-danger-soft); color: var(--sc-danger); }
    .badge--info    { background: var(--sc-info-soft); color: var(--sc-info); }
    .badge--primary { background: var(--sc-primary-soft); color: var(--sc-primary); }
  `
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');
}
