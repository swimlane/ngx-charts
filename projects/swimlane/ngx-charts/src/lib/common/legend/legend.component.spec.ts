import { TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';

import { ChartCommonModule } from '../chart-common.module';
import { ColorHelper } from '../color.helper';
import { Color } from '../../utils/color-sets';
import { ScaleType } from '../types/scale-type.enum';

const seriesData = ['complete', 'not complete'];
const longLabel = 'A very long legend label that should truncate with an ellipsis when the legend width is constrained';

@Component({
  selector: 'test-component',
  template: `
    <ngx-charts-legend
      class="chart-legend"
      [title]="legendTitle"
      [colors]="colors"
      [data]="seriesData"
      [height]="legendHeight"
      [width]="legendWidth"
      (labelClick)="events.push(['click', $event])"
      (labelActivate)="events.push(['activate', $event.name])"
      (labelDeactivate)="events.push(['deactivate', $event.name])"
    >
    </ngx-charts-legend>
  `,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- preserve pre-Angular-22 Default CD behavior
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ChartCommonModule]
})
class TestComponent {
  seriesData: any = seriesData;
  legendTitle: string = 'Test legend title';
  colors: any;
  legendHeight: number = 200;
  legendWidth: number = 120;
  events: [string, string][] = [];

  constructor() {
    const scheme: Color = {
      selectable: false,
      name: 'test',
      domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA'],
      group: ScaleType.Ordinal
    };
    this.colors = new ColorHelper(scheme, scheme.group, [], null);
  }
}

describe('<ngx-charts-legend>', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestComponent]
    });
  });

  it('should set the legend labels', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const labelsElement = fixture.debugElement.nativeElement.querySelector('.legend-labels');

    expect(labelsElement).toBeDefined();
    expect(labelsElement.childElementCount).toEqual(2);

    expect(labelsElement.children[0].textContent).toContain('complete');
    expect(labelsElement.children[1].textContent).toContain('not complete');
  });

  it('should apply vertical-legend class when horizontal is false', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const labelsElement = fixture.debugElement.nativeElement.querySelector('.legend-labels');

    expect(labelsElement.classList.contains('vertical-legend')).toBe(true);
    expect(labelsElement.classList.contains('horizontal-legend')).toBe(false);
  });

  it('should render legend-entry nodes for CSS ellipsis layout', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const entries = fixture.debugElement.nativeElement.querySelectorAll('.legend-entry');

    expect(entries.length).toEqual(2);
  });

  it('should keep full label in title and use ellipsis styles for long labels', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.componentInstance.seriesData = [longLabel];
    fixture.detectChanges();

    const entry = fixture.debugElement.nativeElement.querySelector('.legend-entry');
    const text = fixture.debugElement.nativeElement.querySelector('.legend-label-text');
    const styles = getComputedStyle(text);

    expect(entry.getAttribute('title')).toBe(longLabel);
    expect(styles.textOverflow).toBe('ellipsis');
    expect(styles.overflow).toBe('hidden');
    expect(styles.whiteSpace).toBe('nowrap');
  });

  it('should make every entry reachable and operable with the keyboard', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const entries: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.legend-entry'));
    expect(entries.map(entry => entry.tabIndex)).toEqual([0, 0]);
    expect(entries.map(entry => entry.getAttribute('role'))).toEqual(['button', 'button']);

    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    entries[0].dispatchEvent(enter);
    entries[1].dispatchEvent(space);
    entries[1].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true }));

    expect(fixture.componentInstance.events).toEqual([
      ['click', 'complete'],
      ['click', 'not complete']
    ]);
    expect(space.defaultPrevented).toBe(true);
  });

  it('should activate the entry while it has keyboard focus', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const entry: HTMLElement = fixture.nativeElement.querySelector('.legend-entry');
    vi.spyOn(entry, 'matches').mockReturnValue(true);
    entry.dispatchEvent(new FocusEvent('focus'));
    entry.dispatchEvent(new FocusEvent('blur'));

    expect(fixture.componentInstance.events).toEqual([
      ['activate', 'complete'],
      ['deactivate', 'complete']
    ]);
  });

  it('should keep the entry active until it is neither hovered nor focused', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('ngx-charts-legend-entry');
    const entry: HTMLElement = host.querySelector('.legend-entry');
    const focusVisible = vi.spyOn(entry, 'matches').mockReturnValue(true);
    const deactivated = () => fixture.componentInstance.events.filter(([type]) => type === 'deactivate').length;

    entry.dispatchEvent(new FocusEvent('focus'));
    host.dispatchEvent(new MouseEvent('mouseenter'));
    host.dispatchEvent(new MouseEvent('mouseleave'));
    expect(deactivated()).toBe(0);

    host.dispatchEvent(new MouseEvent('mouseenter'));
    focusVisible.mockReturnValue(false);
    entry.dispatchEvent(new FocusEvent('blur'));
    expect(deactivated()).toBe(0);

    host.dispatchEvent(new MouseEvent('mouseleave'));
    expect(deactivated()).toBe(1);
  });

  it('should keep a clicked entry active once a key press makes its focus visible', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('ngx-charts-legend-entry');
    const entry: HTMLElement = host.querySelector('.legend-entry');
    const focusVisible = vi.spyOn(entry, 'matches').mockReturnValue(false);
    const deactivated = () => fixture.componentInstance.events.filter(([type]) => type === 'deactivate').length;

    host.dispatchEvent(new MouseEvent('mouseenter'));
    entry.dispatchEvent(new FocusEvent('focus'));
    focusVisible.mockReturnValue(true);
    host.dispatchEvent(new MouseEvent('mouseleave'));
    expect(deactivated()).toBe(0);

    focusVisible.mockReturnValue(false);
    entry.dispatchEvent(new FocusEvent('blur'));
    expect(deactivated()).toBe(1);
  });

  it('should activate a clicked entry when a later key press makes its focus visible', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement.querySelector('.legend-entry');
    const focusVisible = vi.spyOn(element, 'matches').mockReturnValue(false);
    element.dispatchEvent(new FocusEvent('focus'));
    expect(fixture.componentInstance.events).toEqual([]);

    focusVisible.mockReturnValue(true);
    element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' }));
    element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' }));
    element.dispatchEvent(new FocusEvent('blur'));
    expect(fixture.componentInstance.events.map(([type]) => type)).toEqual(['activate', 'deactivate']);
  });

  it('should not activate the entry again when a click focuses it', () => {
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    const entry: HTMLElement = fixture.nativeElement.querySelector('.legend-entry');
    vi.spyOn(entry, 'matches').mockReturnValue(false);
    entry.dispatchEvent(new FocusEvent('focus'));
    entry.dispatchEvent(new FocusEvent('blur'));

    expect(fixture.componentInstance.events).toEqual([]);
  });
});
