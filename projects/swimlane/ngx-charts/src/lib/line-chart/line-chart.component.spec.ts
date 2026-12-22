import { TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { APP_BASE_HREF } from '@angular/common';

import { TooltipArea } from '../common/tooltip-area.component';
import { LineChartModule } from './line-chart.module';

vi.setConfig({ testTimeout: 30000, hookTimeout: 30000 });

@Component({
  selector: 'test-component',
  template: `
    <ngx-charts-line-chart
      [animations]="false"
      [view]="[400, 800]"
      [scheme]="{ domain: ['#5AA454'] }"
      [results]="data"
      (select)="selected = $event"
    >
    </ngx-charts-line-chart>
  `,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- preserve pre-Angular-22 Default CD behavior
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [LineChartModule]
})
class TestComponent {
  data = [
    {
      name: 'Temperature',
      series: [
        { name: 0, value: 5 },
        { name: 1, value: 8 },
        { name: 2, value: 3 }
      ]
    }
  ];
  selected: any;
}

describe('<ngx-charts-line-chart>', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, TestComponent],
      providers: [{ provide: APP_BASE_HREF, useValue: '/' }]
    });
  });

  for (const x of [0, 1]) {
    it(`shows a clickable dot when hovering the point at x = ${x}`, () => {
      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();

      fixture.debugElement.query(By.directive(TooltipArea)).componentInstance.hover.emit({ value: x });
      fixture.detectChanges();

      const circle = fixture.nativeElement.querySelector('circle');
      expect(circle).not.toBeNull();

      circle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(fixture.componentInstance.selected.name).toBe(x);
    });
  }
});
