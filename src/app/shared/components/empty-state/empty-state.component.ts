import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-box">
      <p class="empty-title">{{ title() }}</p>
      @if (description()) {
        <p class="empty-desc">{{ description() }}</p>
      }
    </div>
  `,
  styles: `
    .empty-box {
      text-align: center;
      padding: 2.5rem 1.25rem;
      background: var(--sc-surface);
      border: 1px dashed var(--sc-border-strong);
      border-radius: var(--sc-radius);
    }
    .empty-title {
      font-weight: 700;
      color: var(--sc-text);
      font-size: 1rem;
    }
    .empty-desc {
      margin-top: 0.35rem;
      color: var(--sc-text-muted);
      font-size: 0.9rem;
    }
  `
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
