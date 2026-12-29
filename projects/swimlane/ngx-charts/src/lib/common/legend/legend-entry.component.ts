import { Component, Input, Output, ChangeDetectionStrategy, HostListener, EventEmitter } from '@angular/core';

@Component({
  selector: 'ngx-charts-legend-entry',
  template: `
    <span
      [title]="formattedLabel"
      role="button"
      tabindex="0"
      class="legend-entry"
      [class.active]="isActive"
      (click)="select.emit(formattedLabel)"
      (keydown.enter)="onKeydown($event)"
      (keydown.space)="onKeydown($event)"
      (focus)="onFocus($event)"
      (blur)="onBlur()"
    >
      <span class="legend-label-color" [style.background-color]="color" (click)="toggle.emit(formattedLabel)"> </span>
      <span class="legend-label-text">
        {{ trimmedLabel }}
      </span>
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class LegendEntryComponent {
  @Input() color: string;
  @Input() label: string;
  @Input() formattedLabel: string;
  @Input() isActive: boolean = false;

  @Output() select: EventEmitter<string> = new EventEmitter();
  @Output() activate: EventEmitter<{ name: string }> = new EventEmitter();
  @Output() deactivate: EventEmitter<{ name: string }> = new EventEmitter();
  @Output() toggle: EventEmitter<string> = new EventEmitter();

  private hovered = false;
  private focused = false;

  get trimmedLabel(): string {
    return this.formattedLabel || '(empty)';
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.hovered = true;
    this.activate.emit({ name: this.label });
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.hovered = false;
    if (!this.focused) {
      this.deactivate.emit({ name: this.label });
    }
  }

  onKeydown(event: Event): void {
    event.preventDefault();
    if (!(event as KeyboardEvent).repeat) {
      this.select.emit(this.formattedLabel);
    }
  }

  onFocus(event: FocusEvent): void {
    // a click focuses the entry too, but there the pointer already activated it
    if ((event.target as Element).matches(':focus-visible')) {
      this.focused = true;
      if (!this.hovered) {
        this.activate.emit({ name: this.label });
      }
    }
  }

  onBlur(): void {
    if (this.focused) {
      this.focused = false;
      if (!this.hovered) {
        this.deactivate.emit({ name: this.label });
      }
    }
  }
}
