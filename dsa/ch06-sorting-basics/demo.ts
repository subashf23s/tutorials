import lesson from 'virtual:lesson/ch06-sorting-basics';
import { bubbleSort } from '../src/algorithms/sorting/bubble';
import { insertionSort } from '../src/algorithms/sorting/insertion';
import { selectionSort } from '../src/algorithms/sorting/selection';
import type { SortOptions } from '../src/algorithms/sorting/shared';
import type { Comparator } from '../src/core/comparator';
import { numberComparator } from '../src/core/comparator';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { Trace, type TraceEvent } from '../src/core/trace';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { Stepper } from '../src/site/stepper';
import { button, formatNumber, h, range, segmented, stat } from '../src/site/ui';

type Algorithm = 'insertion' | 'selection' | 'bubble';
type Pattern = 'random' | 'sorted' | 'reversed' | 'few' | 'nearly';

type SortFn = <T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>) => T[];

const SORTS: Record<Algorithm, SortFn> = {
  insertion: insertionSort,
  selection: selectionSort,
  bubble: bubbleSort,
};

const LABELS: Record<Algorithm, string> = {
  insertion: 'Insertion',
  selection: 'Selection',
  bubble: 'Bubble',
};

let algorithm: Algorithm = 'insertion';
let pattern: Pattern = 'random';
let size = 16;
let input: number[] = [];
let stepper: Stepper | null = null;
let trace: Trace | null = null;

const barsHost = h('div', { class: 'flex h-56 items-end gap-1' });
const pointerHost = h('div', { class: 'flex flex-wrap gap-1.5' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'Press Play to sort.' });
const stepStat = stat('Step', '0 / 0');
const comparisonStat = stat('Comparisons', 0);
const swapStat = stat('Swaps', 0);
const writeStat = stat('Writes', 0);
const raceHost = h('div', { class: 'grid gap-2 sm:grid-cols-3' });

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
  value: 280,
  format: (value) => `${value} ms`,
  onInput: (value) => stepper?.setInterval(value),
});

function generate(): number[] {
  const rng = createRng(4242 + size * 17);
  switch (pattern) {
    case 'sorted':
      return Array.from({ length: size }, (_value, index) => index + 1);
    case 'reversed':
      return Array.from({ length: size }, (_value, index) => size - index);
    case 'few':
      return Array.from({ length: size }, () => (rng.int(3) + 1) * 10);
    case 'nearly': {
      const values = Array.from({ length: size }, (_value, index) => index + 1);
      for (let index = 0; index < Math.max(1, Math.floor(size / 8)); index++) {
        const at = 1 + rng.int(Math.max(1, size - 2));
        const value = values[at]!;
        values[at] = values[at + 1]!;
        values[at + 1] = value;
      }
      return values;
    }
    default:
      return Array.from({ length: size }, () => rng.int(95) + 5);
  }
}

function drawBars(snapshot: readonly number[], event: TraceEvent | null): void {
  const max = Math.max(...snapshot, 1);
  const highlight = new Set(event?.indices ?? []);
  const sortedAll = event?.type === 'done';

  barsHost.replaceChildren(
    ...snapshot.map((value, index) => {
      const active = highlight.has(index);
      const color = sortedAll
        ? 'bg-success'
        : active
          ? event?.type === 'compare'
            ? 'bg-warning'
            : 'bg-brand'
          : 'bg-brand-soft';
      return h(
        'div',
        { class: 'flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1' },
        h('div', {
          class: `w-full rounded-t ${color}`,
          style: { height: `${Math.max(2, (value / max) * 100)}%` },
          title: `${value} at index ${index}`,
        }),
        h('span', { class: 'mono hidden text-[0.5rem] text-ink-subtle sm:block', text: String(index) }),
      );
    }),
  );

  const pointers = event?.pointers ?? {};
  const chips = Object.entries(pointers)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .map(([name, value]) => h('span', { class: 'chip mono', text: `${name}=${value}` }));

  pointerHost.replaceChildren(
    h('span', { class: 'chip chip-brand', text: event?.type ?? 'ready' }),
    ...(chips.length > 0 ? chips : [h('span', { class: 'text-xs text-ink-subtle', text: 'no pointers' })]),
  );

  if (event) message.textContent = event.message;
  if (stepper) stepStat.set(`${Math.max(0, stepper.position + 1)} / ${stepper.length}`);
}

function runRace(): void {
  const results = (Object.keys(SORTS) as Algorithm[]).map((name) => {
    const counter = new Counter();
    const copy = [...input];
    const started = counter.snapshot();
    const output = SORTS[name](copy, counter.comparator(numberComparator), { counter });
    const finished = counter.snapshot();
    return {
      name,
      comparisons: finished.comparisons - started.comparisons,
      swaps: finished.swaps - started.swaps,
      writes: finished.writes - started.writes,
      sorted: output.every((value, index) => index === 0 || value >= output[index - 1]!),
    };
  });

  raceHost.replaceChildren(
    ...results.map((result) =>
      h(
        'button',
        {
          type: 'button',
          class: `card flex flex-col gap-1 p-2 text-left transition-colors ${
            result.name === algorithm ? 'border-brand ring-2 ring-brand/30' : 'hover:bg-surface-muted'
          }`,
          'aria-pressed': String(result.name === algorithm),
          on: {
            click: () => {
              algorithm = result.name;
              rebuild();
            },
          },
        },
        h(
          'div',
          { class: 'flex items-center justify-between gap-2' },
          h('span', { class: 'text-sm font-bold', text: LABELS[result.name] }),
          h('span', { class: `mono text-[0.62rem] ${result.sorted ? 'text-success' : 'text-danger'}`, text: result.sorted ? 'sorted' : 'BROKEN' }),
        ),
        h('span', {
          class: 'mono text-[0.68rem] text-ink-muted',
          text: `${formatNumber(result.comparisons)} cmp · ${formatNumber(result.swaps)} sw · ${formatNumber(result.writes)} wr`,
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
  const sort = SORTS[algorithm];

  // Attach the array state at each event so the stepper can replay it.
  const emit = trace.emit.bind(trace);
  trace.emit = (event: TraceEvent): void => {
    emit({ ...event, meta: { ...event.meta, snapshot: [...working] } });
  };

  sort(working, counter.comparator(numberComparator), { counter, trace });

  comparisonStat.set(counter.comparisons);
  swapStat.set(counter.swaps);
  writeStat.set(counter.writes);
  stepStat.set(`0 / ${trace.events.length}`);
  message.textContent = 'Press Play to sort.';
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
  min: 6,
  max: 28,
  value: size,
  onInput: (value) => {
    size = value;
    rebuild();
  },
});

const algorithmControl = segmented(
  [
    { value: 'insertion', label: 'Insertion' },
    { value: 'selection', label: 'Selection' },
    { value: 'bubble', label: 'Bubble' },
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
    { value: 'nearly', label: 'Nearly sorted' },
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
  h(
    'div',
    { class: 'flex flex-wrap items-end gap-2' },
    sizeControl.root,
    algorithmControl.root,
    patternControl.root,
    speedControl.root,
  ),
  h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, stepButton, resetButton),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' }, stepStat.root, comparisonStat.root, swapStat.root, writeStat.root),
  barsHost,
  pointerHost,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Sorted input: insertion and bubble finish in n−1 comparisons; selection still does n(n−1)/2.' }),
    h('li', { text: 'Reversed input: insertion reaches its worst case with n(n−1)/2 comparisons and shifts.' }),
    h('li', { text: 'Selection sort has few swaps but never adapts, which is the trade-off the counter makes visible.' }),
    h('li', { text: 'The race cards use the same input. Only the operation counts differ, not the result.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch06-sorting-basics'),
  summary: 'Replay insertion, selection, and bubble sort on the same input and compare their counted work.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

rebuild();
