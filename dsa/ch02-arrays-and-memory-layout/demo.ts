import lesson from 'virtual:lesson/ch02-arrays-and-memory-layout';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, formatNumber, formatPercent, h, range, segmented, stat } from '../src/site/ui';
import { DynamicArray } from '../src/structures/dynamic-array';
import { traceTraversal, type CacheAccess } from '../src/systems/cache-sim';

/* ------------------------------------------------------------------ array */

const array = new DynamicArray<number>(8, new Counter());
let nextValue = 1;

const arrayGrid = h('div', {
  class: 'grid gap-1',
  style: { gridTemplateColumns: 'repeat(auto-fill, minmax(2.25rem, 1fr))' },
});

const lengthStat = stat('Length', 0);
const capacityStat = stat('Capacity', 8);
const loadStat = stat('Load', '0%');
const copiesStat = stat('Copies', 0);
const growStat = stat('Grows / shrinks', '0 / 0');

function renderArray(): void {
  const cells: HTMLElement[] = [];
  for (let index = 0; index < array.capacity; index++) {
    const live = index < array.length;
    const value = live ? array.get(index) : undefined;
    const cell = h('div', {
      class: `flex aspect-square items-center justify-center rounded border text-xs font-bold ${
        live ? 'border-brand-soft bg-brand-soft text-brand-strong' : 'border-dashed border-border text-ink-subtle'
      }`,
      title: live ? `index ${index} · value ${String(value)}` : `index ${index} · unallocated`,
      text: live ? String(value) : '·',
    });
    cells.push(cell);
  }
  arrayGrid.replaceChildren(...cells);
  lengthStat.set(array.length);
  capacityStat.set(array.capacity);
  loadStat.set(formatPercent(array.loadFactor, 0));
  copiesStat.set(formatNumber(array.stats.copies));
  growStat.set(`${array.stats.grows} / ${array.stats.shrinks}`);
}

const rng = createRng(2024);

function fill(count: number): void {
  for (let index = 0; index < count; index++) {
    array.push(rng.int(90) + 10);
    nextValue++;
  }
  renderArray();
}

const arrayControls = h(
  'div',
  { class: 'flex flex-wrap items-center gap-2' },
  button('Push', () => {
    array.push(nextValue++);
    renderArray();
  }),
  button('Push 8', () => fill(8)),
  button('Insert at 0', () => {
    array.insert(0, nextValue++);
    renderArray();
  }),
  button('Remove at 0', () => {
    array.remove(0);
    renderArray();
  }),
  button('Pop', () => {
    array.pop();
    renderArray();
  }),
  button('Reset', () => {
    while (array.length > 0) array.pop();
    array.stats.copies = 0;
    array.stats.grows = 0;
    array.stats.shrinks = 0;
    nextValue = 1;
    renderArray();
  }),
);

/* ------------------------------------------------------------------ cache */

const CACHE_LINES = 8;
const LINE_SIZE = 8;

let matrixSize = 16;
let order: 'row' | 'column' = 'row';
let accesses: CacheAccess[] = [];
let step = -1;
let timer: number | null = null;

const matrixHost = h('div', { class: 'grid gap-[2px]' });
const cacheHits = stat('Hits', 0);
const cacheMisses = stat('Misses', 0);
const cacheRate = stat('Hit rate', '—');
const cacheLineStat = stat('Lines touched', 0);

const playButton = button('Play traversal', () => {
  if (timer !== null) {
    stopPlayback();
    return;
  }
  if (step >= accesses.length - 1) step = -1;
  timer = window.setInterval(() => {
    if (step >= accesses.length - 1) {
      stopPlayback();
      return;
    }
    step++;
    renderCache();
  }, 35);
  playButton.textContent = 'Pause';
});

const stepButton = button('Step', () => {
  stopPlayback();
  if (step < accesses.length - 1) {
    step++;
    renderCache();
  }
});

const resetCacheButton = button('Restart', () => {
  stopPlayback();
  step = -1;
  renderCache();
});

function stopPlayback(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
  playButton.textContent = 'Play traversal';
}

function buildMatrix(size: number): number[][] {
  return Array.from({ length: size }, (_row, row) =>
    Array.from({ length: size }, (_column, column) => row * size + column),
  );
}

function rebuildCache(): void {
  stopPlayback();
  step = -1;
  const matrix = buildMatrix(matrixSize);
  accesses = traceTraversal(matrix, order, CACHE_LINES, LINE_SIZE);
  matrixHost.style.gridTemplateColumns = `repeat(${matrixSize}, minmax(0, 1fr))`;
  matrixHost.replaceChildren(
    ...Array.from({ length: matrixSize * matrixSize }, () =>
      h('div', {
        class: 'aspect-square rounded-[2px] bg-surface-muted',
        style: { minWidth: '6px' },
      }),
    ),
  );
  renderCache();
}

function renderCache(): void {
  const cells = matrixHost.children;
  const visited = new Set<number>();
  let hits = 0;
  let misses = 0;

  for (let index = 0; index < Math.min(step + 1, accesses.length); index++) {
    const access = accesses[index]!;
    const cell = cells[access.row * matrixSize + access.column] as HTMLElement | undefined;
    if (!cell) continue;
    visited.add(access.row * matrixSize + access.column);
    if (access.hit) hits++;
    else misses++;
    cell.style.background = access.hit ? 'var(--color-success-soft)' : 'var(--color-warning-soft)';
    cell.style.outline = '0';
    cell.title = `row ${access.row}, column ${access.column} · address ${access.address} · line ${access.line} · ${access.hit ? 'hit' : 'miss'}`;
  }

  if (step >= 0 && step < accesses.length) {
    const current = accesses[step]!;
    const cell = cells[current.row * matrixSize + current.column] as HTMLElement | undefined;
    if (cell) cell.style.outline = '2px solid var(--color-brand)';
  }

  for (let index = 0; index < cells.length; index++) {
    if (!visited.has(index)) {
      const cell = cells[index] as HTMLElement;
      cell.style.background = 'var(--color-surface-muted)';
      cell.style.outline = '0';
    }
  }

  const done = Math.min(step + 1, accesses.length);
  cacheHits.set(hits);
  cacheMisses.set(misses);
  cacheRate.set(done === 0 ? '—' : formatPercent(hits / done, 1));
  cacheLineStat.set(new Set(accesses.slice(0, done).map((access) => access.line)).size);
}

const sizeControl = range({
  label: 'Matrix size',
  min: 8,
  max: 24,
  step: 4,
  value: matrixSize,
  format: (value) => `${value} × ${value}`,
  onInput: (value) => {
    matrixSize = value;
    rebuildCache();
  },
});

const orderControl = segmented(
  [
    { value: 'row', label: 'Row-major' },
    { value: 'column', label: 'Column-major' },
  ],
  order,
  (value) => {
    order = value;
    rebuildCache();
  },
);

const cacheStats = h(
  'div',
  { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' },
  cacheHits.root,
  cacheMisses.root,
  cacheRate.root,
  cacheLineStat.root,
);

/* ------------------------------------------------------------------ stage */

const stage = h(
  'div',
  { class: 'flex flex-col gap-4' },
  h(
    'section',
    { class: 'flex flex-col gap-3' },
    h(
      'div',
      { class: 'flex flex-wrap items-end justify-between gap-3' },
      h(
        'div',
        {},
        h('p', { class: 'text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle', text: 'Dynamic array' }),
        h('p', { class: 'text-sm text-ink-muted', text: 'Length vs capacity, and the copies that make growth amortized O(1).' }),
      ),
      h(
        'div',
        { class: 'grid grid-cols-3 gap-2 sm:grid-cols-5' },
        lengthStat.root,
        capacityStat.root,
        loadStat.root,
        copiesStat.root,
        growStat.root,
      ),
    ),
    arrayGrid,
    arrayControls,
  ),
  h('div', { class: 'h-px bg-border' }),
  h(
    'section',
    { class: 'flex flex-col gap-3' },
    h(
      'div',
      { class: 'flex flex-wrap items-end justify-between gap-3' },
      h(
        'div',
        {},
        h('p', { class: 'text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle', text: 'Cache model' }),
        h('p', { class: 'text-sm text-ink-muted', text: `${CACHE_LINES} LRU lines × ${LINE_SIZE} elements. Same accesses, different misses.` }),
      ),
      h('div', { class: 'flex flex-wrap items-center gap-2' }, sizeControl.root, orderControl.root),
    ),
    h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, stepButton, resetCacheButton),
    cacheStats,
    h('div', { class: 'max-h-80 overflow-auto rounded-lg border border-border p-1' }, matrixHost),
  ),
);

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'p',
    { class: 'text-sm leading-relaxed text-ink-muted' },
    'Push until the capacity doubles: the copy count jumps, then stays flat for a long stretch. That is amortization. Then run both traversals: the cell colours show the same 256 accesses producing very different hit counts.',
  ),
);

const inspector = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'Cost model' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'get/set: O(1) — address arithmetic plus a bounds check.' }),
    h('li', { text: 'push/pop: O(1) amortized; O(n) on a resize.' }),
    h('li', { text: 'insert/remove at 0: O(n) shifts. Watch the copy counter.' }),
    h('li', { text: 'Capacity stays within 4× of length: 2× growth, 2× shrink at 25%.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch02-arrays-and-memory-layout'),
  summary: 'Build a growable array, count the copies, then watch the cache reward sequential access.',
  lessonHtml: lesson,
  stage,
  controls,
  inspector,
});

fill(12);
rebuildCache();
