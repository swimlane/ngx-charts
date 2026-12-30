import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';

import { ChartCommonModule } from '../chart-common.module';
import { ColorHelper } from '../color.helper';
import { Color } from '../../utils/color-sets';
import { ScaleType } from '../types/scale-type.enum';

@Component({
  selector: 'test-component',
  template: `
    <ngx-charts-advanced-legend
      [label]="legendLabel"
      [colors]="colors"
      [data]="data"
      [width]="legendWidth"
      [animations]="false"
      [roundPercentages]="roundPercentages"
      [valueFormatting]="valueFormatting"
      [labelFormatting]="labelFormatting"
      [percentageFormatting]="percentageFormatting"
      (select)="events.push(['select', $event.name])"
      (activate)="events.push(['activate', $event.name])"
      (deactivate)="events.push(['deactivate', $event.name])"
    >
    </ngx-charts-advanced-legend>
  `,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- preserve pre-Angular-22 Default CD behavior
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ChartCommonModule]
})
class TestComponent {
  legendLabel: string = 'Test legend label';
  colors: any;
  legendWidth: number;
  data: any;
  roundPercentages = false;
  events: [string, string][] = [];

  constructor() {
    const scheme: Color = {
      selectable: false,
      name: 'test',
      domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA'],
      group: ScaleType.Ordinal
    };
    this.colors = new ColorHelper(scheme, scheme.group, [], null);
    this.data = [
      { name: 'a', value: 8 },
      { name: 'b', value: 12 },
      { name: 'c', value: 20 },
      { name: 'd', value: 30 },
      { name: 'e', value: 46 },
      { name: 'f', value: 24 }
    ];
  }

  valueFormatting: (value: number) => any = value => value;
  labelFormatting: (value: string) => any = label => label;
  percentageFormatting: (value: number) => any = percentage => percentage;
}

describe('<ngx-charts-advanced-legend>', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestComponent]
    });
  });

  it('should render label and legend with values for each item', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const labelElement = fixture.debugElement.nativeElement.querySelector('.total-label');
    const roundedTotalElement = fixture.debugElement.nativeElement.querySelector('.advanced-pie-legend').children[0];
    const { legendItemsElements, legendItemValueElements, legendItemLabelElements, legendItemPercentElements } =
      loadLegendItemElements(fixture);

    expect(labelElement).toBeDefined();
    expect(roundedTotalElement).toBeDefined();

    expect(labelElement.textContent).toContain('Test legend label');
    expect(roundedTotalElement.textContent).toContain('140');
    expect(legendItemsElements.childElementCount).toBe(6);
    expect(Array.from(legendItemValueElements).map((x: Element) => x.textContent.trim())).toEqual([
      '8',
      '12',
      '20',
      '30',
      '46',
      '24'
    ]);
    expect(Array.from(legendItemLabelElements).map((x: Element) => x.textContent.trim())).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
      'f'
    ]);
    expect(Array.from(legendItemPercentElements).map((x: Element) => x.textContent.trim())).toEqual([
      '5.714%',
      '8.571%',
      '14.286%',
      '21.429%',
      '32.857%',
      '17.143%'
    ]);
  });

  it('should apply formatting functions', () => {
    const fixture = TestBed.createComponent(TestComponent);
    const component = fixture.componentInstance;
    component.valueFormatting = value => value.toFixed(2);
    component.labelFormatting = label => `X:${label}`;
    component.percentageFormatting = percentage => Math.round(percentage);
    fixture.detectChanges();

    const { legendItemsElements, legendItemValueElements, legendItemLabelElements, legendItemPercentElements } =
      loadLegendItemElements(fixture);

    expect(legendItemsElements.childElementCount).toBe(6);
    expect(Array.from(legendItemValueElements).map((x: Element) => x.textContent.trim())).toEqual([
      '8.00',
      '12.00',
      '20.00',
      '30.00',
      '46.00',
      '24.00'
    ]);
    expect(Array.from(legendItemLabelElements).map((x: Element) => x.textContent.trim())).toEqual([
      'X:a',
      'X:b',
      'X:c',
      'X:d',
      'X:e',
      'X:f'
    ]);
    expect(Array.from(legendItemPercentElements).map((x: Element) => x.textContent.trim())).toEqual([
      '6%',
      '9%',
      '14%',
      '21%',
      '33%',
      '17%'
    ]);
  });

  it('should round percentages with 2 decimals and sum to 100% when roundPercentages is true', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.componentInstance.roundPercentages = true;
    fixture.detectChanges();
    const { legendItemPercentElements } = loadLegendItemElements(fixture);

    expect(Array.from(legendItemPercentElements).map((x: Element) => x.textContent.trim())).toEqual([
      '5.71%',
      '8.57%',
      '14.29%',
      '21.43%',
      '32.86%',
      '17.14%'
    ]);

    const percentages = Array.from(legendItemPercentElements).map((x: Element) => {
      const text = x.textContent.trim();
      return parseFloat(text.replace('%', ''));
    });

    const sum = percentages.reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
  });

  it('should ensure rounded percentages sum to 100% for equal percentage values', () => {
    const fixture = TestBed.createComponent(TestComponent);
    const component = fixture.componentInstance;
    component.roundPercentages = true;

    component.data = [
      { name: 'a', value: 1 },
      { name: 'b', value: 1 },
      { name: 'c', value: 1 }
    ];
    fixture.detectChanges();
    const { legendItemPercentElements } = loadLegendItemElements(fixture);
    const percentages = Array.from(legendItemPercentElements).map((x: Element) => {
      const text = x.textContent.trim();
      return parseFloat(text.replace('%', ''));
    });
    const sum = Number(percentages.reduce((a, b) => a + b, 0).toFixed(2));
    expect(sum).toBe(100);
  });

  it('should ensure rounded percentages sum to 100% for edge cases', () => {
    const fixture = TestBed.createComponent(TestComponent);
    const component = fixture.componentInstance;
    component.roundPercentages = true;

    component.data = [
      { name: 'a', value: 900 },
      { name: 'b', value: 1 },
      { name: 'c', value: 2 },
      { name: 'd', value: 3 },
      { name: 'e', value: 4 },
      { name: 'f', value: 5 }
    ];
    fixture.detectChanges();
    const { legendItemPercentElements } = loadLegendItemElements(fixture);
    const percentages = Array.from(legendItemPercentElements).map((x: Element) => {
      const text = x.textContent.trim();
      return parseFloat(text.replace('%', ''));
    });
    const sum = Number(percentages.reduce((a, b) => a + b, 0).toFixed(2));
    expect(sum).toBe(100);
  });

  it('should ensure rounded percentages sum to 0 if all values are zero', () => {
    const fixture = TestBed.createComponent(TestComponent);
    const component = fixture.componentInstance;
    component.roundPercentages = true;

    component.data = [
      { name: 'a', value: 0 },
      { name: 'b', value: 0 },
      { name: 'c', value: 0 },
      { name: 'd', value: 0 },
      { name: 'e', value: 0 },
      { name: 'f', value: 0 }
    ];
    fixture.detectChanges();
    const { legendItemPercentElements } = loadLegendItemElements(fixture);
    const percentages = Array.from(legendItemPercentElements).map((x: Element) => {
      const text = x.textContent.trim();
      return parseFloat(text.replace('%', ''));
    });
    const sum = Number(percentages.reduce((a, b) => a + b, 0).toFixed(2));
    expect(sum).toBe(0);
  });

  it('should make every item reachable and operable with the keyboard', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const items: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.legend-item'));
    expect(items.every(item => item.tabIndex === 0 && item.getAttribute('role') === 'button')).toBe(true);

    vi.spyOn(items[0], 'matches').mockReturnValue(true);
    items[0].dispatchEvent(new FocusEvent('focus'));
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true }));
    items[0].dispatchEvent(new FocusEvent('blur'));

    expect(fixture.componentInstance.events).toEqual([
      ['activate', 'a'],
      ['select', 'a'],
      ['select', 'a'],
      ['deactivate', 'a']
    ]);
  });

  it('should keep a focused item active while the pointer passes and the data is updated', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const item: HTMLElement = fixture.nativeElement.querySelector('.legend-item');
    vi.spyOn(item, 'matches').mockReturnValue(true);
    const deactivated = () => fixture.componentInstance.events.filter(([type]) => type === 'deactivate').length;

    item.dispatchEvent(new FocusEvent('focus'));
    fixture.componentInstance.data = fixture.componentInstance.data.map(d => ({ ...d }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.legend-item')).toBe(item);

    item.dispatchEvent(new MouseEvent('mouseenter'));
    item.dispatchEvent(new MouseEvent('mouseleave'));
    expect(deactivated()).toBe(0);

    item.dispatchEvent(new FocusEvent('blur'));
    expect(deactivated()).toBe(1);
  });

  it('should keep a clicked item active once a key press makes its focus visible', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const item: HTMLElement = fixture.nativeElement.querySelector('.legend-item');
    const focusVisible = vi.spyOn(item, 'matches').mockReturnValue(false);
    const deactivated = () => fixture.componentInstance.events.filter(([type]) => type === 'deactivate').length;

    item.dispatchEvent(new MouseEvent('mouseenter'));
    item.dispatchEvent(new FocusEvent('focus'));
    focusVisible.mockReturnValue(true);
    item.dispatchEvent(new MouseEvent('mouseleave'));
    expect(deactivated()).toBe(0);

    focusVisible.mockReturnValue(false);
    item.dispatchEvent(new FocusEvent('blur'));
    expect(deactivated()).toBe(1);
  });

  it('should activate a clicked item when a later key press makes its focus visible', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement.querySelector('.legend-item');
    const focusVisible = vi.spyOn(element, 'matches').mockReturnValue(false);
    element.dispatchEvent(new FocusEvent('focus'));
    expect(fixture.componentInstance.events).toEqual([]);

    focusVisible.mockReturnValue(true);
    element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' }));
    element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' }));
    element.dispatchEvent(new FocusEvent('blur'));
    expect(fixture.componentInstance.events.map(([type]) => type)).toEqual(['activate', 'deactivate']);
  });

  function loadLegendItemElements(fixture: ComponentFixture<TestComponent>) {
    const legendItemsElements = fixture.debugElement.nativeElement.querySelector('.legend-items');
    const legendItemValueElements = fixture.debugElement.nativeElement.querySelectorAll('.legend-items .item-value');
    const legendItemLabelElements = fixture.debugElement.nativeElement.querySelectorAll('.legend-items .item-label');
    const legendItemPercentElements =
      fixture.debugElement.nativeElement.querySelectorAll('.legend-items .item-percent');
    return {
      legendItemsElements,
      legendItemValueElements,
      legendItemLabelElements,
      legendItemPercentElements
    };
  }
});
