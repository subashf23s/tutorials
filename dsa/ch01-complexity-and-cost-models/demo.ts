import lesson from 'virtual:lesson/ch01-complexity-and-cost-models';
import { binarySearch } from '../src/algorithms/searching/binary';
import { hashLookup } from '../src/algorithms/searching/hash';
import { linearSearch } from '../src/algorithms/searching/linear';
import { numberComparator } from '../src/core/comparator';
import { Counter } from '../src/core/counter';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, formatNumber, h, noteList, range, s, stat } from '../src/site/ui';

interface Measurement {
  exponent: number;
  n: number;
  linear: number;
  binary: number;
  hash: number;
}

const MIN_EXPONENT = 4;
const MAX_EXPONENT = 17;

function measure(exponent: number): Measurement {
  const n = 2 ** exponent;
  const items = Array.from({ length: n }, (_value, index) => index);
  const target = n - 1;

  const linearCounter = new Counter();
  linearSearch(items, target, linearCounter.comparator(numberComparator), linearCounter);

  const binaryCounter = new Counter();
  binarySearch(items, target, binaryCounter.comparator(numberComparator), binaryCounter);

  const table = new Map<number, number>();
  for (const value of items) table.set(value, value);
  const hashCounter = new Counter();
  hashLookup(table, target, hashCounter);

  return {
    exponent,
    n,
    linear: linearCounter.comparisons,
    binary: binaryCounter.comparisons,
    hash: hashCounter.probes,
  };
}

const measurements = Array.from({ length: MAX_EXPONENT - MIN_EXPONENT + 1 }, (_value, index) =>
  measure(MIN_EXPONENT + index),
);

function metricCard(label: string, complexity: string, color: string) {
  const value = h('div', { class: 'mono mt-1 text-2xl font-bold text-ink', text: '—' });
  const fill = h('div', { class: `h-full rounded-full ${color}`, style: { width: '0%' } });
  const root = h(
    'div',
    { class: 'card flex flex-col gap-2 p-3' },
    h(
      'div',
      { class: 'flex items-center justify-between gap-2' },
      h('span', { class: 'text-sm font-bold', text: label }),
      h('span', { class: 'chip mono', text: complexity }),
    ),
    value,
    h('div', { class: 'h-2 overflow-hidden rounded-full bg-surface-muted' }, fill),
  );
  return { root, value, fill };
}

const linearCard = metricCard('Linear search', 'O(n)', 'bg-warning');
const binaryCard = metricCard('Binary search', 'O(log n)', 'bg-brand');
const hashCard = metricCard('Hash lookup', 'O(1) expected', 'bg-accent');

const chartHost = h('div', { class: 'w-full overflow-x-auto' });

const stage = h(
  'div',
  { class: 'flex flex-col gap-4' },
  h('div', { class: 'grid gap-3 sm:grid-cols-3' }, linearCard.root, binaryCard.root, hashCard.root),
  chartHost,
);

function drawChart(selectedExponent: number): SVGSVGElement {
  const width = 760;
  const height = 320;
  const pad = { left: 52, right: 18, top: 18, bottom: 38 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const maxCount = Math.max(...measurements.map((entry) => entry.linear), 1);
  const maxLog = Math.log10(maxCount + 1);

  const x = (exponent: number): number =>
    pad.left + ((exponent - MIN_EXPONENT) / (MAX_EXPONENT - MIN_EXPONENT)) * innerWidth;
  const y = (count: number): number =>
    pad.top + innerHeight - (Math.log10(count + 1) / maxLog) * innerHeight;

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'h-auto w-full min-w-[600px]',
    role: 'img',
    'aria-label': 'Log-log chart: linear search grows with n, binary search grows with log n, hashing stays flat',
  });

  for (let power = 0; power <= Math.ceil(maxLog); power++) {
    const guide = y(10 ** power - 1);
    svg.append(
      s('line', {
        x1: pad.left,
        x2: width - pad.right,
        y1: guide,
        y2: guide,
        stroke: 'var(--color-border)',
        'stroke-dasharray': power === 0 ? '0' : '3 5',
      }),
      s('text', {
        x: pad.left - 8,
        y: guide + 4,
        'text-anchor': 'end',
        'font-size': '10',
        fill: 'var(--color-ink-subtle)',
        text: `10^${power}`,
      }),
    );
  }

  for (const exponent of [4, 6, 8, 10, 12, 14, 16]) {
    svg.append(
      s('line', {
        x1: x(exponent),
        x2: x(exponent),
        y1: pad.top,
        y2: height - pad.bottom,
        stroke: 'var(--color-border)',
        'stroke-dasharray': '3 5',
      }),
      s('text', {
        x: x(exponent),
        y: height - 16,
        'text-anchor': 'middle',
        'font-size': '10',
        fill: 'var(--color-ink-subtle)',
        text: `2^${exponent}`,
      }),
    );
  }

  const series = [
    { key: 'linear' as const, color: 'var(--color-warning)', label: 'linear · comparisons' },
    { key: 'binary' as const, color: 'var(--color-brand)', label: 'binary · comparisons' },
    { key: 'hash' as const, color: 'var(--color-accent)', label: 'hash · probes' },
  ];

  for (const line of series) {
    const points = measurements.map((entry) => `${x(entry.exponent)},${y(entry[line.key])}`).join(' ');
    svg.append(
      s('polyline', {
        points,
        fill: 'none',
        stroke: line.color,
        'stroke-width': '2.5',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      }),
    );
    for (const entry of measurements) {
      svg.append(s('circle', { cx: x(entry.exponent), cy: y(entry[line.key]), r: 2.5, fill: line.color }));
    }
  }

  svg.append(
    s('line', {
      x1: x(selectedExponent),
      x2: x(selectedExponent),
      y1: pad.top,
      y2: height - pad.bottom,
      stroke: 'var(--color-ink)',
      'stroke-width': '1.5',
      'stroke-dasharray': '4 4',
    }),
  );

  const legend = h(
    'div',
    { class: 'mt-2 flex flex-wrap gap-3 text-xs text-ink-muted' },
    ...series.map((line) =>
      h(
        'span',
        { class: 'inline-flex items-center gap-1.5' },
        h('span', { class: 'inline-block h-2 w-4 rounded-full', style: { background: line.color } }),
        line.label,
      ),
    ),
    h('span', { class: 'inline-flex items-center gap-1.5' }, h('span', { class: 'inline-block h-2 w-4 rounded-full bg-ink' }), 'selected n'),
    h('span', { text: 'y axis: log10(count + 1)' }),
  );

  const wrapper = h('div', { class: 'w-full' }, svg, legend);
  chartHost.replaceChildren(wrapper);
  return svg;
}

const nControl = range({
  label: 'Input size (log scale)',
  min: MIN_EXPONENT,
  max: MAX_EXPONENT,
  step: 1,
  value: 10,
  format: (exponent) => `2^${exponent} = ${formatNumber(2 ** exponent)}`,
  onInput: (exponent) => {
    stopSweep();
    update(exponent);
  },
});

const nStat = stat('n', '—');
const linearStat = stat('Linear comparisons', '—');
const binaryStat = stat('Binary comparisons', '—');
const hashStat = stat('Hash probes', '—');
const ratioStat = stat('Linear / binary', '—');

const inspector = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-3' }, nStat.root, linearStat.root, binaryStat.root, hashStat.root, ratioStat.root),
  h('p', { class: 'text-xs leading-relaxed text-ink-subtle', text: 'Counts are operations, not milliseconds. The target is the last element, so linear search hits its worst case while binary search still halves the range.' }),
);

function update(exponent: number): void {
  const measurement = measurements[exponent - MIN_EXPONENT]!;
  linearCard.value.textContent = formatNumber(measurement.linear);
  binaryCard.value.textContent = formatNumber(measurement.binary);
  hashCard.value.textContent = formatNumber(measurement.hash);

  const max = Math.log10(measurement.linear + 1);
  linearCard.fill.style.width = '100%';
  binaryCard.fill.style.width = `${Math.max(4, (Math.log10(measurement.binary + 1) / max) * 100)}%`;
  hashCard.fill.style.width = `${Math.max(4, (Math.log10(measurement.hash + 1) / max) * 100)}%`;

  nStat.set(formatNumber(measurement.n));
  linearStat.set(formatNumber(measurement.linear));
  binaryStat.set(formatNumber(measurement.binary));
  hashStat.set(formatNumber(measurement.hash));
  ratioStat.set(`${(measurement.linear / measurement.binary).toFixed(1)}×`);

  drawChart(exponent);
}

let sweepTimer: number | null = null;
const sweepButton = button('Sweep sizes', () => {
  if (sweepTimer !== null) {
    stopSweep();
    return;
  }
  sweepTimer = window.setInterval(() => {
    const current = Number(nControl.input.value);
    if (current >= MAX_EXPONENT) {
      stopSweep();
      return;
    }
    nControl.set(current + 1);
    update(current + 1);
  }, 420);
  sweepButton.textContent = 'Stop sweep';
});

function stopSweep(): void {
  if (sweepTimer !== null) {
    window.clearInterval(sweepTimer);
    sweepTimer = null;
  }
  sweepButton.textContent = 'Sweep sizes';
}

const controls = h(
  'div',
  { class: 'flex flex-wrap items-end gap-3' },
  nControl.root,
  sweepButton,
  button('Reset', () => {
    stopSweep();
    nControl.set(10);
    update(10);
  }),
  h('p', { class: 'max-w-md text-xs leading-relaxed text-ink-subtle', text: 'The y axis is log-scaled so all three series fit. A straight line here means polynomial growth; a flat line means the input size stopped mattering.' }),
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  noteList([
    'Doubling n doubles linear comparisons. That is the definition of O(n), not a benchmark.',
    'Binary search adds about one comparison when n doubles, which is why 2^17 fits in 17 steps.',
    'Hashing stays flat on average, but the map still has to store every key. O(1) lookup is not O(1) memory.',
    'The model can lie: a hash lookup with an adversarial collision function becomes O(n). Chapter 05 makes that real.',
  ]),
);

mountChapter({
  chapter: chapterFromId('ch01-complexity-and-cost-models'),
  summary: 'Count the operation that dominates, then check the growth. This chapter builds the counter the rest of the course uses.',
  lessonHtml: lesson,
  stage,
  controls,
  inspector,
  notes,
});

nControl.set(10);
update(10);
