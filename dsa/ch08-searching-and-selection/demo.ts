import lesson from 'virtual:lesson/ch08-searching-and-selection';
import { countOccurrences, firstOccurrence, lastOccurrence, lowerBound, medianOfMedians, quickSelect, upperBound } from '../src/algorithms/searching';
import { numberComparator } from '../src/core/comparator';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { Trace, type TraceEvent } from '../src/core/trace';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { Stepper } from '../src/site/stepper';
import { button, formatNumber, h, range, segmented, stat } from '../src/site/ui';

type Mode = 'quick' | 'robust';

let size = 24;
let values: number[] = [];
let target = 0;
let k = 0;
let mode: Mode = 'quick';
let trace: Trace | null = null;
let stepper: Stepper | null = null;

const cellHost = h('div', { class: 'flex flex-wrap gap-1' });
const boundsHost = h('div', { class: 'grid gap-2 sm:grid-cols-2 lg:grid-cols-4' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'Pick a target to see its boundaries.' });
const lowerStat = stat('lowerBound', '—');
const upperStat = stat('upperBound', '—');
const countStat = stat('count', '—');
const comparisonStat = stat('Comparisons', 0);
const selectStat = stat('Selected', '—');
const quickStat = stat('Quickselect cmp', '—');
const robustStat = stat('Median-of-medians cmp', '—');
const stepStat = stat('Step', '0 / 0');

function generate(): number[] {
  const rng = createRng(8080 + size * 13);
  const generated: number[] = [];
  let current = rng.int(4) + 1;
  for (let index = 0; index < size; index++) {
    generated.push(current);
    current += rng.int(4);
  }
  return generated;
}

function recomputeBounds(): void {
  const counter = new Counter();
  const wrapped = counter.comparator(numberComparator);
  const lower = lowerBound(values, target, wrapped, counter);
  const upper = upperBound(values, target, wrapped, counter);
  const count = countOccurrences(values, target, wrapped, counter);
  const first = firstOccurrence(values, target, wrapped, counter);
  const last = lastOccurrence(values, target, wrapped, counter);

  lowerStat.set(lower);
  upperStat.set(upper);
  countStat.set(count);
  comparisonStat.set(counter.comparisons);

  boundsHost.replaceChildren(
    h('div', { class: 'rounded border border-border bg-surface-muted p-2' }, h('div', { class: 'text-[0.62rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'first / last' }), h('div', { class: 'mono text-sm', text: first < 0 ? 'absent' : `${first} / ${last}` })),
    h('div', { class: 'rounded border border-border bg-surface-muted p-2' }, h('div', { class: 'text-[0.62rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'insertion point' }), h('div', { class: 'mono text-sm', text: String(lower) })),
    h('div', { class: 'rounded border border-border bg-surface-muted p-2' }, h('div', { class: 'text-[0.62rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'equal run' }), h('div', { class: 'mono text-sm', text: count === 0 ? 'empty' : `[${lower}, ${upper})` })),
    h('div', { class: 'rounded border border-border bg-surface-muted p-2' }, h('div', { class: 'text-[0.62rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'search cost' }), h('div', { class: 'mono text-sm', text: `${counter.comparisons} cmp for n=${values.length}` })),
  );

  cellHost.replaceChildren(
    ...values.map((value, index) => {
      const status = index < lower ? 'below' : index >= upper ? 'above' : 'equal';
      const tone =
        status === 'equal'
          ? 'border-brand bg-brand text-white'
          : status === 'below'
            ? 'border-border bg-surface-muted text-ink-subtle'
            : 'border-border bg-surface-raised text-ink-muted';
      return h('div', {
        class: `mono flex h-12 w-10 flex-col items-center justify-center rounded border text-xs ${tone}`,
        title: `index ${index} · ${status}`,
        text: String(value),
      });
    }),
  );
}

function runSelection(): void {
  stepper?.destroy();
  const probe = new Counter();
  const copy = [...values];
  const selected = mode === 'quick'
    ? quickSelect(copy, k, probe.comparator(numberComparator), { counter: probe })
    : medianOfMedians([...values], k, probe.comparator(numberComparator), { counter: probe });

  selectStat.set(selected);
  stepStat.set(`0 / 0`);

  const quickCounter = new Counter();
  quickSelect([...values], k, quickCounter.comparator(numberComparator), { counter: quickCounter });
  const robustCounter = new Counter();
  medianOfMedians([...values], k, robustCounter.comparator(numberComparator), { counter: robustCounter });
  quickStat.set(formatNumber(quickCounter.comparisons));
  robustStat.set(formatNumber(robustCounter.comparisons));

  trace = new Trace();
  const emit = trace.emit.bind(trace);
  const shuffled = [...values];
  const rng = createRng(4321 + k);
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = rng.int(index + 1);
    const value = shuffled[index]!;
    shuffled[index] = shuffled[other]!;
    shuffled[other] = value;
  }

  trace.emit = (event: TraceEvent): void => {
    emit({
      ...event,
      meta: {
        ...event.meta,
        lower: lowerBound(values, target, numberComparator),
        upper: upperBound(values, target, numberComparator),
        snapshot: [...shuffled],
      },
    });
  };

  // Replay a real partition sequence so the event list is not synthetic.
  if (mode === 'quick') quickSelect(shuffled, k, numberComparator, { trace });
  else medianOfMedians(shuffled, k, numberComparator, { trace });

  stepStat.set(`0 / ${trace.events.length}`);
  message.textContent = `Selected rank ${k}: ${selected}. The array was partitioned, not sorted.`;

  stepper = new Stepper(trace.events, {
    interval: Number(speedControl.input.value),
    onRender: (event) => {
      const snapshot = (event?.meta?.snapshot as number[] | undefined) ?? values;
      const lower = Number(event?.meta?.lower ?? 0);
      const upper = Number(event?.meta?.upper ?? 0);
      cellHost.replaceChildren(
        ...snapshot.map((value, index) => {
          const inRange = index >= lower && index < upper;
          return h('div', {
            class: `mono flex h-12 w-10 flex-col items-center justify-center rounded border text-xs ${
              inRange ? 'border-brand bg-brand text-white' : 'border-border bg-surface-raised text-ink-muted'
            }`,
            title: `partitioned index ${index}`,
            text: String(value),
          });
        }),
      );
      if (event) message.textContent = event.message;
      stepStat.set(`${Math.max(0, (stepper?.position ?? -1) + 1)} / ${stepper?.length ?? 0}`);
    },
    onEnd: () => {
      playButton.textContent = 'Play';
    },
  });
  playButton.textContent = 'Play';
}

const playButton = button('Play partition', () => {
  if (!stepper) return;
  stepper.toggle();
  playButton.textContent = stepper.playing ? 'Pause' : 'Play';
});

const stepButton = button('Step', () => {
  stepper?.stepForward();
  playButton.textContent = 'Play';
});

const resetButton = button('Reset', () => {
  stepper?.reset();
  playButton.textContent = 'Play';
  recomputeBounds();
});

const sizeControl = range({
  label: 'Array size',
  min: 8,
  max: 64,
  value: size,
  onInput: (value) => {
    size = value;
    values = generate();
    target = values[Math.floor(values.length / 2)] ?? 0;
    targetControl.set(target);
    targetControl.output.textContent = String(target);
    k = values.length >> 1;
    kControl.set(k);
    kControl.output.textContent = String(k);
    refresh();
  },
});

const targetControl = range({
  label: 'Target value',
  min: 0,
  max: 100,
  value: target,
  onInput: (value) => {
    target = value;
    recomputeBounds();
  },
});

const kControl = range({
  label: 'Selection rank k',
  min: 0,
  max: 31,
  value: k,
  onInput: (value) => {
    k = value;
    runSelection();
  },
});

const modeControl = segmented(
  [
    { value: 'quick', label: 'Quickselect' },
    { value: 'robust', label: 'Median of medians' },
  ],
  mode,
  (value) => {
    mode = value;
    runSelection();
  },
);

const speedControl = range({
  label: 'Step delay',
  min: 60,
  max: 600,
  step: 20,
  value: 200,
  format: (value) => `${value} ms`,
  onInput: (value) => stepper?.setInterval(value),
});

function refresh(): void {
  kControl.input.max = String(Math.max(0, values.length - 1));
  targetControl.input.min = String(values[0] ?? 0);
  targetControl.input.max = String((values[values.length - 1] ?? 0) + 3);
  recomputeBounds();
  runSelection();
}

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'flex flex-wrap items-end gap-2' }, sizeControl.root, targetControl.root, kControl.root, modeControl.root),
  h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, stepButton, resetButton, speedControl.root),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' }, lowerStat.root, upperStat.root, countStat.root, comparisonStat.root),
  cellHost,
  boundsHost,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'lowerBound returns an insertion point in [0, n], so absent values need no special case.' }),
    h('li', { text: 'The equal run is [lowerBound, upperBound); count is the width, first and last are its ends.' }),
    h('li', { text: 'Quickselect partitions only the side containing k. Median of medians adds work up front to bound the worst case.' }),
    h('li', { text: 'The selection trace permutes the array. A sorted result is a coincidence; the rank is the contract.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch08-searching-and-selection'),
  summary: 'Move a target through a sorted array to see the boundary invariants, then race two selection algorithms.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

values = generate();
target = values[Math.floor(values.length / 2)] ?? 0;
k = values.length >> 1;
refresh();
