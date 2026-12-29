# Theming

The colors of texts, grid lines and legends can be changed with CSS custom properties. They can be set on any ancestor of a chart, for example to support a dark theme:

```css
.dark {
  --ngx-charts-text-color: #a0aabe;
  --ngx-charts-grid-color: #2f3646;
  --ngx-charts-refline-color: #455066;
  --ngx-charts-tint-color: rgba(255, 255, 255, 0.05);
  --ngx-charts-legend-active-color: #fff;
}
```

Use `--ngx-charts-text-color: currentColor` to give the texts of a chart the text color of the page.

| Custom property                    | Default                                       | Used for                                                                                |
| ---------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------- |
| `--ngx-charts-text-color`          | `#666` in gauges, otherwise the inherited fill | Texts in the chart and the ticks of gauges                                              |
| `--ngx-charts-grid-color`          | `#ddd`                                        | Grid lines                                                                              |
| `--ngx-charts-refline-color`       | `#a8b2c7`                                     | Reference lines                                                                         |
| `--ngx-charts-tint-color`          | `rgba(0, 0, 0, 0.05)`                         | Background of legends, timelines, gauges and every other grid panel                     |
| `--ngx-charts-legend-color`        | `#afb7c8`                                     | Legend labels                                                                           |
| `--ngx-charts-legend-active-color` | `#000`                                        | Active and hovered legend labels                                                        |
