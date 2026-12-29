import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { APP_BASE_HREF } from '@angular/common';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { single } from '../../../../../../src/app/data';
import { BarChartModule } from '../bar-chart/bar-chart.module';

@Component({
  selector: 'test-component',
  template: `
    <ngx-charts-bar-vertical
      [animations]="false"
      [view]="[400, 800]"
      [results]="data"
      [xAxis]="true"
      [yAxis]="true"
      [showGridLines]="true"
      [legend]="true"
    >
    </ngx-charts-bar-vertical>
  `,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- preserve pre-Angular-22 Default CD behavior
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [BarChartModule]
})
class TestComponent {
  data: any = single;
}

describe('CSS custom properties', () => {
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestComponent],
      providers: [{ provide: APP_BASE_HREF, useValue: '/' }]
    });
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  // jsdom does not resolve `var()`, so the declared values are compared
  const getDeclaredValue = (selector: string, property: string) =>
    getComputedStyle(element.querySelector(selector)).getPropertyValue(property);

  it('should use the inherited fill for texts by default', () => {
    expect(getDeclaredValue('.tick text', 'fill')).toBe('var(--ngx-charts-text-color, inherit)');
  });

  it('should keep the default color of grid lines', () => {
    expect(getDeclaredValue('.gridline-path', 'stroke')).toBe('var(--ngx-charts-grid-color, #ddd)');
  });

  it('should keep the default colors of legends', () => {
    expect(getDeclaredValue('.legend-labels', 'background')).toBe('var(--ngx-charts-tint-color, rgba(0, 0, 0, 0.05))');
    expect(getDeclaredValue('.legend-label', 'color')).toBe('var(--ngx-charts-legend-color, #afb7c8)');
  });

  it('should not override the fill of applications', () => {
    const style = document.createElement('style');
    style.textContent = 'text { fill: red; }';
    document.head.append(style);

    expect(getDeclaredValue('.tick text', 'fill')).toBe('red');
    style.remove();
  });
});
