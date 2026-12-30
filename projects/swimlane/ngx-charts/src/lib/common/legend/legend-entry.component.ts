import {
  Component,
  Input,
  Output,
  ChangeDetectionStrategy,
  ElementRef,
  HostListener,
  EventEmitter,
  ViewChild
} from '@angular/core';

@Component({
  selector: 'ngx-charts-legend-entry',
  template: `
    <span
      #entry
      [title]="formattedLabel"
      role="button"
      tabindex="0"
      class="legend-entry"
      [class.active]="isActive"
      (click)="select.emit(formattedLabel)"
      (keydown.enter)="onKeydown($event)"
      (keydown.space)="onKeydown($event)"
      (keyup)="onFocus($event)"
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

  @ViewChild('entry', { static: true }) private entry: ElementRef<HTMLElement>;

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
    // a key press can make an entry that was focused by a click match :focus-visible without a new focus event
    this.focused = this.focused || this.entry.nativeElement.matches(':focus-visible');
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

  onFocus(event: Event): void {
    // a click focuses the entry too, but there the pointer already activated it
    // the focus becomes visible with the next key press, which is why this runs on keyup as well
    if (!this.focused && (event.target as Element).matches(':focus-visible')) {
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
