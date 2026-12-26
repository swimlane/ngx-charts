import { APP_BASE_HREF } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { AreaChartComponent } from '../../area-chart/area-chart.component';
import { AreaChartModule } from '../../area-chart/area-chart.module';
import { AreaChartNormalizedComponent } from '../../area-chart/area-chart-normalized.component';
import { AreaChartStackedComponent } from '../../area-chart/area-chart-stacked.component';
import { LineChartComponent } from '../../line-chart/line-chart.component';
import { LineChartModule } from '../../line-chart/line-chart.module';

describe('Timeline layout', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, LineChartModule, AreaChartModule],
      providers: [{ provide: APP_BASE_HREF, useValue: '/' }]
    });
  });

  const charts = [LineChartComponent, AreaChartComponent, AreaChartStackedComponent, AreaChartNormalizedComponent];

  for (const chart of charts) {
    it(`${chart.name} reserves space only when it renders a timeline`, () => {
      const fixture = TestBed.createComponent<InstanceType<typeof chart>>(chart);
      fixture.componentRef.setInput('view', [500, 300]);
      fixture.componentRef.setInput('animations', false);

      function render(names: (string | number | Date)[], timeline: boolean): number {
        fixture.componentRef.setInput('results', [
          { name: 'Sales', series: names.map((name, value) => ({ name, value })) }
        ]);
        fixture.componentRef.setInput('timeline', timeline);
        fixture.detectChanges();
        return fixture.componentInstance.dims.height;
      }

      const fullHeight = render(['A', 'B'], false);
      expect(render(['A', 'B'], true)).toBe(fullHeight);
      expect(fixture.nativeElement.querySelector('[ngx-charts-timeline]')).toBeNull();

      const reducedHeight = render([1, 2], true);
      expect(reducedHeight).toBeLessThan(fullHeight);
      expect(fixture.nativeElement.querySelector('[ngx-charts-timeline]')).not.toBeNull();
      expect(render([new Date(0), new Date(1000)], true)).toBe(reducedHeight);
      expect(render(['A', 'B'], true)).toBe(fullHeight);
    });
  }
});
