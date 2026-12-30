import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewEncapsulation
} from '@angular/core';
import { trimLabel } from '../trim-label.helper';
import { formatLabel } from '../label.helper';
import { DataItem, StringOrNumberOrDate } from '../../models/chart-data.model';
import { ColorHelper } from '../color.helper';
import { roundPercentagesWithDecimals } from '../percentage.helper';

export interface AdvancedLegendItem {
  value: StringOrNumberOrDate;
  _value: StringOrNumberOrDate;
  color: string;
  data: DataItem;
  label: string;
  displayLabel: string;
  originalLabel: string;
  percentage: string;
}

@Component({
  selector: 'ngx-charts-advanced-legend',
  template: `
    <div class="advanced-pie-legend" [style.width.px]="width">
      <div
        *ngIf="animations"
        class="total-value"
        ngx-charts-count-up
        [countTo]="roundedTotal"
        [valueFormatting]="valueFormatting"
      ></div>
      <div class="total-value" *ngIf="!animations">
        {{ valueFormatting ? valueFormatting(roundedTotal) : defaultValueFormatting(roundedTotal) }}
      </div>
      <div class="total-label">
        {{ label }}
      </div>
      <div class="legend-items-container">
        <div class="legend-items">
          <div
            *ngFor="let legendItem of legendItems; trackBy: trackBy"
            role="button"
            tabindex="0"
            class="legend-item"
            (mouseenter)="onMouseEnter(legendItem)"
            (mouseleave)="onMouseLeave($event, legendItem)"
            (click)="select.emit(legendItem.data)"
            (keydown.enter)="onKeydown($event, legendItem.data)"
            (keydown.space)="onKeydown($event, legendItem.data)"
            (keyup)="onFocus($event, legendItem)"
            (focus)="onFocus($event, legendItem)"
            (blur)="onBlur(legendItem)"
          >
            <div class="item-color" [style.border-left-color]="legendItem.color"></div>
            <div
              *ngIf="animations"
              class="item-value"
              ngx-charts-count-up
              [countTo]="legendItem._value"
              [valueFormatting]="valueFormatting"
            ></div>
            <div *ngIf="!animations" class="item-value">
              {{ valueFormatting ? valueFormatting(legendItem.value) : defaultValueFormatting(legendItem.value) }}
            </div>
            <div class="item-label">{{ legendItem.displayLabel }}</div>
            <div
              *ngIf="animations"
              class="item-percent"
              ngx-charts-count-up
              [countDecimals]="2"
              [countTo]="legendItem.percentage"
              [countSuffix]="'%'"
            ></div>
            <div *ngIf="!animations" class="item-percent">{{ legendItem.percentage.toLocaleString() }}%</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./advanced-legend.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class AdvancedLegendComponent implements OnChanges {
  @Input() width: number;
  @Input() data: DataItem[];
  @Input() colors: ColorHelper;
  @Input() label: string = 'Total';
  @Input() animations: boolean = true;
  @Input() roundPercentages: boolean = true;

  @Output() select: EventEmitter<DataItem> = new EventEmitter();
  @Output() activate: EventEmitter<DataItem> = new EventEmitter();
  @Output() deactivate: EventEmitter<DataItem> = new EventEmitter();

  legendItems: AdvancedLegendItem[] = [];
  total: number;
  roundedTotal: number;

  @Input() valueFormatting: (value: StringOrNumberOrDate) => any;
  @Input() labelFormatting: (value: string) => string = label => label;
  @Input() percentageFormatting: (value: number) => number = percentage => percentage;

  defaultValueFormatting: (value: StringOrNumberOrDate) => string = value => value.toLocaleString();

  // labels, because the data items are replaced when the chart updates
  private hoveredLabel: string = null;
  private focusedLabel: string = null;

  ngOnChanges(changes: SimpleChanges): void {
    this.update();
  }

  onMouseEnter(item: AdvancedLegendItem): void {
    this.hoveredLabel = item.label;
    this.activate.emit(item.data);
  }

  onMouseLeave(event: MouseEvent, item: AdvancedLegendItem): void {
    this.hoveredLabel = null;
    // a key press can make an item that was focused by a click match :focus-visible without a new focus event
    if ((event.target as Element).matches(':focus-visible')) {
      this.focusedLabel = item.label;
    }
    if (this.focusedLabel !== item.label) {
      this.deactivate.emit(item.data);
    }
  }

  onKeydown(event: Event, item: DataItem): void {
    event.preventDefault();
    if (!(event as KeyboardEvent).repeat) {
      this.select.emit(item);
    }
  }

  onFocus(event: Event, item: AdvancedLegendItem): void {
    // a click focuses the item too, but there the pointer already activated it
    // the focus becomes visible with the next key press, which is why this runs on keyup as well
    if (this.focusedLabel !== item.label && (event.target as Element).matches(':focus-visible')) {
      this.focusedLabel = item.label;
      if (this.hoveredLabel !== item.label) {
        this.activate.emit(item.data);
      }
    }
  }

  onBlur(item: AdvancedLegendItem): void {
    if (this.focusedLabel === item.label) {
      this.focusedLabel = null;
      if (this.hoveredLabel !== item.label) {
        this.deactivate.emit(item.data);
      }
    }
  }

  getTotal(): number {
    return this.data.map(d => Number(d.value)).reduce((sum, d) => sum + d, 0);
  }

  update(): void {
    this.total = this.getTotal();
    this.roundedTotal = this.total;

    this.legendItems = this.getLegendItems();
  }

  getLegendItems(): AdvancedLegendItem[] {
    const values = this.data.map(d => Number(d.value));
    const percentages = this.roundPercentages
      ? roundPercentagesWithDecimals(values)
      : values.map(v => (v / this.total) * 100);

    return (this.data as any).map((d, index) => {
      const label = formatLabel(d.name);
      const value = d.value;
      const color = this.colors.getColor(label);
      const percentage = this.roundPercentages ? percentages[index] : this.getPercentage(values[index]);
      const formattedLabel = typeof this.labelFormatting === 'function' ? this.labelFormatting(label) : label;

      return {
        _value: value,
        data: d,
        value,
        color,
        label: formattedLabel,
        displayLabel: trimLabel(formattedLabel, 20),
        origialLabel: d.name,
        percentage: this.percentageFormatting
          ? this.percentageFormatting(parseFloat(percentage.toLocaleString()))
          : percentage.toLocaleString()
      };
    });
  }

  getPercentage(value: number): number {
    return this.total > 0 ? (value / this.total) * 100 : 0;
  }

  trackBy(index: number, item: AdvancedLegendItem) {
    return item.label;
  }
}
