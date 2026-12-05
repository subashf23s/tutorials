# 22 · Data display

> A chart is an argument. The encoding either supports the claim or quietly
> exaggerates it.

## Why this matters

Users make decisions from charts: hire, spend, cancel, escalate. A truncated axis
or a rainbow palette doesn't just look amateur — it changes what the number
appears to say. And unlike a typo, a misleading chart is invisible to the person
who made it, because they already know the real value.

Data display is also where “design” and “engineering” overlap most: the same
table serves a 12-row review and a 12,000-row export, and the difference between
those two is a density decision, not a color decision.

## The principle

**Choose the encoding by the comparison, start bars at zero, label the axes,
format the numbers, and give every chart a text equivalent.**

### Encoding, in order of accuracy

People judge **position** most accurately, then **length**, then **angle**, then
**area**, then **color**. Pick the highest-ranked encoding that answers the
question.

| Question | Best encoding | Avoid |
| --- | --- | --- |
| Compare categories | Horizontal bars (position + length) | Pie with 12 slices |
| Change over time | Line or column, ordered by time | Unordered bars |
| Part of a whole | Stacked bar, or a single number + bar | Donut with tiny slices |
| Distribution | Histogram, dot plot | Average-only summary |
| Correlation | Scatter | Two separate bars |
| Exact value | Table | Chart with no labels |

### Chart honesty

1. **Bars start at zero.** A bar encodes magnitude by length; cutting the bottom
   lies about the ratio. Lines may use a non-zero baseline if labeled, because
   they encode change, not magnitude.
2. **One scale per axis.** Dual y-axes let you manufacture any correlation.
3. **Consistent intervals.** No uneven time buckets, no 3D, no exploded pies.
4. **Cherry-picked ranges hide context.** Show enough history to include the
   baseline, and label the window (“last 8 weeks”).
5. **Area and radius scale by the square.** A 2× wider bubble is 4× the area.
6. **Color has meaning or no job.** Sequential for magnitude, diverging for
   signed values, categorical only for categories. Never rainbow for a single
   series.
7. **Every chart has a text equivalent** — a table, a summary, or `aria-label`
   with the takeaway.

### Tables

| Density | Use | Row height |
| --- | --- | --- |
| **Comfortable** | Reading, reviewing, touch | 56–64px |
| **Compact** | Scanning, comparing many rows | 36–44px |
| **Ultra-compact** | Power users, exports | 28–32px |

- Numbers **right-align** and use `tabular-nums`; text left-aligns.
- One unit in the header (“Amount (USD)”), not repeated in every cell.
- Show the **same precision** down a column. `$1,200` next to `$1,203.48` reads
  as a mistake.
- Sort affordance on the header, current sort visible.
- A sticky header once the table scrolls.

### Number formatting

| Value | Weak | Strong |
| --- | --- | --- |
| 1249.5 | `1249.5` | `1,250` |
| 0.284 | `0.284` | `28.4%` |
| 1249000 | `1249000` | `1.25M` (or `$1.25M`) |
| 1250000 | `1,250,000.00` | `$1.25M` in a KPI, `$1,250,000` in a table |
| Delta | `0.124` | `+12.4%` with an arrow and color |

Use `Intl.NumberFormat`. It handles grouping, currency, compact notation, and
locale without string math.

### Sparklines

A sparkline is a trend, not a value. Pair it with the number and the delta;
never make it the only signal. Keep the aspect ratio stable, drop axes and
labels, and keep the stroke at ≥2px.

## Anatomy of an honest chart

1. **Title that states the claim** (“Revenue grew 12% in six weeks”).
2. **Axis labels and units**, with a zero baseline for bars.
3. **Consistent color** — one hue for one series.
4. **Direct labels** on the values that matter.
5. **Text equivalent** — a table toggle or a hidden summary.
6. **Source and window** — where the data came from, what range it covers.
7. **Empty and loading states** (chapter 20), so the chart never lies by omission.

## Tailwind in practice

A right-aligned numeric cell:

```html
<td class="px-4 py-2.5 text-right tabular-nums text-ink">$1,249.50</td>
```

A zero-baseline column chart from data attributes:

```html
<div class="flex h-40 items-end gap-1" role="img"
     aria-label="Weekly revenue, 18k to 31k, rising over six weeks">
  <div class="flex-1 rounded-t bg-brand" style="height: 58%"></div>
  <div class="flex-1 rounded-t bg-brand" style="height: 66%"></div>
  <div class="flex-1 rounded-t bg-brand" style="height: 61%"></div>
</div>
```

A sparkline:

```html
<svg viewBox="0 0 100 28" class="h-7 w-24" aria-hidden="true">
  <polyline points="0,20 20,18 40,21 60,12 80,10 100,6"
            fill="none" stroke="currentColor" stroke-width="2"
            class="text-brand" stroke-linecap="round" stroke-linejoin="round" />
</svg>
```

Compact currency in JS:

```js
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
money.format(1249000); // "$1.2M"
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Bar baseline | Starts at $24k | Starts at $0, labeled |
| Series color | Five bright hues | One hue, one series |
| Axis | None | Gridlines, units, window |
| Range | Only the good months | Eight weeks, labeled |
| Pie | 12 slices | Replaced by ranked bars |
| Numbers | Raw floats, mixed precision | `Intl`, same precision |
| Table | 12 dense rows, left-aligned numbers | Density toggle, right-aligned tabular |
| Trend | Number only | Number + delta + sparkline |
| A11y | Canvas with no label | `role="img"` summary + table toggle |

**The cost of refined:** more labeling (which can feel noisy), a real table
fallback, and the discipline to show bad months. The payoff is that the chart
survives scrutiny and the dashboard survives a board meeting.

## Common mistakes

1. **Truncated bar axis.** Makes a 4% change look like 400%.
2. **Dual axes.** Any correlation, on demand.
3. **Rainbow palette for one series.** Color with no job.
4. **Pie charts with many slices.** Angle is a weak encoding.
5. **Area scaled linearly from radius.** Exaggerates the big value.
6. **Mixed precision in a column.** Destroys scanability.
7. **Left-aligned numbers.** Impossible to compare.
8. **No units.** Dollars? Thousands? Percent?
9. **3D and shadows.** Occlusion plus distortion.
10. **Chart without a text equivalent.** Invisible to screen readers.

## Exercise — 60 min

1. Open the naive panel. Write the claim the chart appears to make, then the
   claim the data actually supports.
2. List every violation: baseline, range, palette, precision, alignment, units,
   accessibility.
3. Rebuild one chart honestly: zero baseline, one hue, labeled axes, direct
   labels, and a table toggle.
4. Format every number with `Intl.NumberFormat`, and use the same precision
   within a column.
5. Add a sparkline column and a comfortable/compact density switch.
6. Read the chart with a screen reader. The summary must state the trend, not
   just the numbers.

## Self-check rubric

- [ ] Bars start at zero; any non-zero line baseline is labeled.
- [ ] One scale, one series color, consistent time intervals.
- [ ] The window and source are stated.
- [ ] Numbers are formatted, unit-labeled, right-aligned, same precision.
- [ ] A text equivalent exists for every chart.
- [ ] The table has a density control and a sticky header.
- [ ] Trend columns pair a delta with the sparkline.
- [ ] Empty and loading states are designed.

## Go deeper

- *The Truthful Art* — Alberto Cairo. Encoding and chart ethics.
- *Storytelling with Data* — Cole Nussbaumer Knaflic. Direct labeling and
  decluttering.
- Edward Tufte — *The Visual Display of Quantitative Information*.
- Financial Times Visual Vocabulary — a chart-type chooser by question.
- `Intl.NumberFormat` on MDN — the formatting surface you actually need.
