import lesson from 'virtual:lesson/ch07-sorting-advanced';
import { countingSort, heapSort, mergeSort, quickSort, radixSort } from '../src/algorithms/sorting';
import type { SortOptions } from '../src/algorithms/sorting/shared';
import type { Comparator } from '../src/core/comparator';
import { numberComparator } from '../src/core/comparator';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { Trace, type TraceEvent } from '../src/core/trace';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { Stepper } from '../src/site/stepper';
import { button, formatNumber, h, range, segmented, stat } from '../src/site/ui';

type Algorithm = 'merge' | 'quick' | 'heap' | 'counting' | 'radix';
type Pattern = 'random' | 'sorted' | 'reversed' | 'few' | 'organ';

type SortFn = (items: number[], compare: Comparator<number>, options?: SortOptions<number>) => number[];

const RUNS: Record<Algorithm, SortFn> = {
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
  counting: (items, _compare, options) => countingSort(items, (value) => value, options),
  radix: (items, _compare, options) => radixSort(items, (value) => value, options),
};

const LABELS: Record<Algorithm, string> = {
  merge: 'Merge',
  quick: 'Quick (3-way)',
  heap: 'Heap',
  counting: 'Counting',
  radix: 'Radix (base 10)',
};

let algorithm: Algorithm = 'quick';
let pattern: Pattern = 'random';
let size = 32;
let input: number[] = [];
let trace: Trace | null = null;
let stepper: Stepper | null = null;

const barsHost = h('div', { class: 'flex h-64 items-end gap-0.5' });
const chips = h('div', { class: 'flex flex-wrap gap-1.5' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'Press Play to replay the sort.' });
const stepStat = stat('Step', '0 / 0');
const comparisonStat = stat('Comparisons', 0);
const writeStat = stat('Writes', 0);
const swapStat = stat('Swaps', 0);
const raceHost = h('div', { class: 'grid gap-2 sm:grid-cols-3 lg:grid-cols-5' });

const playButton = button('Play', () => {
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
});

const speedControl = range({
  label: 'Step delay',
  min: 60,
  max: 600,
  step: 20,
  value: 220,
  format: (value) => `${value} ms`,
  onInput: (value) => stepper?.setInterval(value),
});

function generate(): number[] {
  const rng = createRng(7100 + size * 31);
  switch (pattern) {
    case 'sorted':
      return Array.from({ length: size }, (_value, index) => (index + 1) * 3);
    case 'reversed':
      return Array.from({ length: size }, (_value, index) => (size - index) * 3);
    case 'few':
      return Array.from({ length: size }, () => (rng.int(4) + 1) * 10);
    case 'organ':
      return Array.from({ length: size }, (_value, index) => (index < size / 2 ? index + 1 : size - index) * 3);
    default:
      return Array.from({ length: size }, () => rng.int(96) + 4);
  }
}

function drawBars(snapshot: readonly number[], event: TraceEvent | null): void {
  const max = Math.max(...snapshot, 1);
  const highlight = new Set(event?.indices ?? []);
  const finished = event?.type === 'done';

  barsHost.replaceChildren(
    ...snapshot.map((value, index) =>
      h('div', {
        class: `min-w-0 flex-1 rounded-t transition-colors ${
          finished ? 'bg-success' : highlight.has(index) ? 'bg-brand' : 'bg-brand-soft'
        }`,
        style: { height: `${Math.max(3, (value / max) * 100)}%` },
        title: `${value} at index ${index}`,
      }),
    ),
  );

  const pointers = event?.pointers ?? {};
  const pointerChips = Object.entries(pointers)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .map(([name, value]) => h('span', { class: 'chip mono', text: `${name}=${value}` }));

  const extras: HTMLElement[] = [];
  if (event?.meta && typeof event.meta.pivot === 'number') {
    extras.push(h('span', { class: 'chip chip-brand mono', text: `pivot=${String(event.meta.pivot)}` }));
  }
  if (event?.meta && typeof event.meta.low === 'number' && typeof event.meta.high === 'number') {
    extras.push(h('span', { class: 'chip mono', text: `range=[${String(event.meta.low)},${String(event.meta.high)})` }));
  }

  chips.replaceChildren(
    h('span', { class: 'chip chip-brand', text: event?.type ?? 'ready' }),
    ...extras,
    ...(pointerChips.length > 0 ? pointerChips : [h('span', { class: 'text-xs text-ink-subtle', text: 'no pointers' })]),
  );

  if (event) message.textContent = event.message;
  if (stepper) stepStat.set(`${Math.max(0, stepper.position + 1)} / ${stepper.length}`);
}

function runRace(): void {
  const runs = (Object.keys(RUNS) as Algorithm[]).map((name) => {
    const counter = new Counter();
    const copy = [...input];
    const output = RUNS[name](copy, counter.comparator(numberComparator), { counter });
    return {
      name,
      comparisons: counter.comparisons,
      writes: counter.writes,
      swaps: counter.swaps,
      sorted: output.every((value, index) => index === 0 || value >= output[index - 1]!),
    };
  });

  raceHost.replaceChildren(
    ...runs.map((run) =>
      h(
        'button',
        {
          type: 'button',
          class: `card flex flex-col gap-1 p-2 text-left transition-colors ${
            run.name === algorithm ? 'border-brand ring-2 ring-brand/30' : 'hover:bg-surface-muted'
          }`,
          'aria-pressed': String(run.name === algorithm),
          on: {
            click: () => {
              algorithm = run.name;
              rebuild();
            },
          },
        },
        h(
          'div',
          { class: 'flex items-center justify-between gap-2' },
          h('span', { class: 'text-xs font-bold', text: LABELS[run.name] }),
          h('span', {
            class: `mono text-[0.6rem] ${run.sorted ? 'text-success' : 'text-danger'}`,
            text: run.sorted ? 'sorted' : 'BROKEN',
          }),
        ),
        h('span', {
          class: 'mono text-[0.64rem] text-ink-muted',
          text: `${formatNumber(run.comparisons)} cmp · ${formatNumber(run.writes)} wr · ${formatNumber(run.swaps)} sw`,
        }),
      ),
    ),
  );
}

function rebuild(): void {
  stepper?.destroy();
  stepper = null;
  input = generate();
  trace = new Trace();

  const working = [...input];
  const counter = new Counter();
  const emit = trace.emit.bind(trace);
  trace.emit = (event: TraceEvent): void => {
    emit({ ...event, meta: { ...event.meta, snapshot: [...working] } });
  };

  RUNS[algorithm](working, counter.comparator(numberComparator), { counter, trace });

  comparisonStat.set(counter.comparisons);
  writeStat.set(counter.writes);
  swapStat.set(counter.swaps);
  stepStat.set(`0 / ${trace.events.length}`);
  message.textContent = 'Press Play to replay the sort.';
  drawBars(input, null);

  stepper = new Stepper(trace.events, {
    interval: Number(speedControl.input.value),
    onRender: (event) => {
      const snapshot = (event?.meta?.snapshot as number[] | undefined) ?? input;
      drawBars(snapshot, event);
    },
    onEnd: () => {
      playButton.textContent = 'Play';
    },
  });

  playButton.textContent = 'Play';
  runRace();
}

const sizeControl = range({
  label: 'Array size',
  min: 8,
  max: 64,
  value: size,
  onInput: (value) => {
    size = value;
    rebuild();
  },
});

const algorithmControl = segmented(
  [
    { value: 'merge', label: 'Merge' },
    { value: 'quick', label: 'Quick' },
    { value: 'heap', label: 'Heap' },
    { value: 'counting', label: 'Counting' },
    { value: 'radix', label: 'Radix' },
  ],
  algorithm,
  (value) => {
    algorithm = value;
    rebuild();
  },
);

const patternControl = segmented(
  [
    { value: 'random', label: 'Random' },
    { value: 'sorted', label: 'Sorted' },
    { value: 'reversed', label: 'Reversed' },
    { value: 'few', label: 'Few unique' },
    { value: 'organ', label: 'Organ pipe' },
  ],
  pattern,
  (value) => {
    pattern = value;
    rebuild();
  },
);

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  raceHost,
  h('div', { class: 'flex flex-wrap items-end gap-2' }, sizeControl.root, algorithmControl.root, patternControl.root, speedControl.root),
  h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, stepButton, resetButton),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' }, stepStat.root, comparisonStat.root, writeStat.root, swapStat.root),
  barsHost,
  chips,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Few unique: 3-way quick keeps one pass per equal block instead of rescanning duplicates.' }),
    h('li', { text: 'Sorted and organ-pipe: median-of-three keeps quick near n log n; a first-element pivot would collapse.' }),
    h('li', { text: 'Counting and radix show 0 comparisons and many writes — the cost model changed, not just the constant.' }),
    h('li', { text: 'Heap sort has the same n log n count on every pattern; it never adapts, and it is not stable.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch07-sorting-advanced'),
  summary: 'Race five O(n log n)-class sorts on one input and watch comparisons, writes, and stability diverge.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

rebuild();
