import lesson from 'virtual:lesson/ch04-recursion-and-recurrences';
import {
  fibCallCount,
  fibonacciIter,
  fibonacciMemo,
  maxStackDepth,
  recurrenceCost,
} from '../src/algorithms/recursion';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, formatNumber, h, range, s, segmented, stat } from '../src/site/ui';

type Mode = 'naive' | 'memo' | 'iter';

interface CallNode {
  id: number;
  n: number;
  depth: number;
  value: number;
  memoHit: boolean;
  children: CallNode[];
}

interface Positioned extends CallNode {
  x: number;
  y: number;
}

let nextId = 0;

function buildNaive(n: number, depth = 0): CallNode {
  const node: CallNode = { id: nextId++, n, depth, value: 0, memoHit: false, children: [] };
  if (n < 2) {
    node.value = n;
    return node;
  }
  const left = buildNaive(n - 1, depth + 1);
  const right = buildNaive(n - 2, depth + 1);
  node.children = [left, right];
  node.value = left.value + right.value;
  return node;
}

function buildMemo(n: number, memo: number[], stats: { calls: number }, depth = 0): CallNode {
  stats.calls++;
  const node: CallNode = { id: nextId++, n, depth, value: 0, memoHit: false, children: [] };
  if (n < 2) {
    node.value = n;
    return node;
  }
  if (memo[n]! >= 0) {
    node.value = memo[n]!;
    node.memoHit = true;
    return node;
  }
  const left = buildMemo(n - 1, memo, stats, depth + 1);
  const right = buildMemo(n - 2, memo, stats, depth + 1);
  node.children = [left, right];
  node.value = left.value + right.value;
  memo[n] = node.value;
  return node;
}

function collect(root: CallNode): CallNode[] {
  const order: CallNode[] = [];
  const walk = (node: CallNode): void => {
    order.push(node);
    for (const child of node.children) walk(child);
  };
  walk(root);
  return order;
}

let mode: Mode = 'naive';
let n = 5;
let root: CallNode | null = null;
let callOrder: CallNode[] = [];
let step = -1;
let timer: number | null = null;

const resultStat = stat('F(n)', '—');
const callsStat = stat('Calls', '—');
const depthStat = stat('Max stack depth', '—');
const growthStat = stat('Growth', '—');
const currentStat = stat('Current call', '—');

const treeHost = h('div', { class: 'w-full overflow-x-auto' });
const memoHost = h('div', { class: 'flex flex-col gap-2' });

function colorFor(node: CallNode): string {
  if (node.memoHit) return 'var(--color-warning-soft)';
  if (node.children.length === 0) return 'var(--color-success-soft)';
  return 'var(--color-brand-soft)';
}

function drawTree(tree: CallNode, order: CallNode[]): void {
  let leaves = 0;
  const positions = new Map<number, Positioned>();
  let maxDepth = 0;

  const place = (node: CallNode): Positioned => {
    maxDepth = Math.max(maxDepth, node.depth);
    if (node.children.length === 0) {
      const placed: Positioned = { ...node, x: leaves * 44 + 24, y: node.depth * 56 + 24 };
      leaves++;
      positions.set(node.id, placed);
      return placed;
    }
    const children = node.children.map(place);
    const x = (children[0]!.x + children[children.length - 1]!.x) / 2;
    const placed: Positioned = { ...node, x, y: node.depth * 56 + 24 };
    positions.set(node.id, placed);
    return placed;
  };

  place(tree);

  const width = Math.max(320, leaves * 44 + 48);
  const height = (maxDepth + 1) * 56 + 40;
  const svg = s('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'h-auto w-full min-w-[320px]',
    role: 'img',
    'aria-label': `Recursion tree for fib(${tree.n}) with ${order.length} calls`,
  });

  const walk = (node: CallNode): void => {
    const here = positions.get(node.id)!;
    for (const child of node.children) {
      const there = positions.get(child.id)!;
      svg.append(
        s('line', {
          x1: here.x,
          y1: here.y,
          x2: there.x,
          y2: there.y,
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.2',
        }),
      );
      walk(child);
    }
  };
  walk(tree);

  const circles = new Map<number, SVGCircleElement>();
  const labels = new Map<number, SVGTextElement>();
  for (const node of order) {
    const position = positions.get(node.id)!;
    const circle = s('circle', {
      cx: position.x,
      cy: position.y,
      r: 12,
      fill: colorFor(node),
      stroke: node.memoHit ? 'var(--color-warning)' : 'var(--color-border-strong)',
      'stroke-width': '1',
    });
    const label = s('text', {
      x: position.x,
      y: position.y + 3.5,
      'text-anchor': 'middle',
      'font-size': '9',
      'font-weight': '700',
      fill: 'var(--color-ink)',
      text: String(node.n),
    });
    circle.append(s('title', {}, `fib(${node.n}) = ${node.value}${node.memoHit ? ' · memo hit' : ''}`));
    svg.append(circle, label);
    circles.set(node.id, circle);
    labels.set(node.id, label);
  }

  treeHost.replaceChildren(svg);
  renderMemoTable(null);

  function highlight(target: CallNode | null): void {
    for (const [id, circle] of circles) {
      const node = order.find((candidate) => candidate.id === id)!;
      circle.setAttribute('fill', colorFor(node));
      circle.setAttribute('stroke', node.memoHit ? 'var(--color-warning)' : 'var(--color-border-strong)');
      circle.setAttribute('stroke-width', '1');
      labels.get(id)?.setAttribute('fill', 'var(--color-ink)');
    }
    if (target) {
      const circle = circles.get(target.id);
      if (circle) {
        circle.setAttribute('fill', 'var(--color-brand)');
        circle.setAttribute('stroke', 'var(--color-brand-strong)');
        circle.setAttribute('stroke-width', '2.5');
      }
      labels.get(target.id)?.setAttribute('fill', target.children.length > 0 ? 'white' : 'var(--color-ink)');
    }
  }

  (treeHost as HTMLElement & { highlight?: (target: CallNode | null) => void }).highlight = highlight;
}

function renderMemoTable(focus: CallNode | null): void {
  const memo = new Array<number>(n + 1).fill(-1);
  for (let k = 2; k <= n; k++) memo[k] = fibonacciIter(k);

  memoHost.replaceChildren(
    h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: `Memo table · fib(0..${n})` }),
    h(
      'div',
      { class: 'flex flex-wrap gap-1' },
      ...memo.map((value, index) =>
        h('div', {
          class: `mono flex min-w-10 flex-col items-center rounded border px-1.5 py-1 text-xs ${
            focus?.n === index ? 'border-brand bg-brand-soft text-brand-strong' : 'border-border bg-surface-muted text-ink-muted'
          }`,
          text: `${index}: ${value < 0 ? '·' : value}`,
        }),
      ),
    ),
  );
}

function stop(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
  playButton.textContent = 'Play calls';
}

const playButton = button('Play calls', () => {
  if (timer !== null) {
    stop();
    return;
  }
  if (step >= callOrder.length - 1) step = -1;
  timer = window.setInterval(() => {
    if (step >= callOrder.length - 1) {
      stop();
      return;
    }
    step++;
    updateStep();
  }, 260);
  playButton.textContent = 'Pause';
});

function updateStep(): void {
  if (mode === 'iter') {
    currentStat.set('—');
    return;
  }
  const node = step >= 0 ? callOrder[step] ?? null : null;
  const tree = treeHost as HTMLElement & { highlight?: (target: CallNode | null) => void };
  tree.highlight?.(node);
  currentStat.set(node ? `fib(${node.n}) = ${node.value}${node.memoHit ? ' (hit)' : ''}` : '—');
  renderMemoTable(node);
}

function rebuild(): void {
  stop();
  step = -1;
  nextId = 0;

  if (mode === 'iter') {
    callOrder = [];
    const values = Array.from({ length: n + 1 }, (_value, index) => fibonacciIter(index));
    treeHost.replaceChildren(
      h(
        'div',
        { class: 'grid gap-2', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(4.5rem, 1fr))' } },
        ...values.map((value, index) =>
          h(
            'div',
            { class: 'card flex flex-col items-center gap-1 px-2 py-2' },
            h('span', { class: 'mono text-[0.62rem] text-ink-subtle', text: `k=${index}` }),
            h('span', { class: 'mono text-lg font-bold', text: String(value) }),
            h('span', { class: 'mono text-[0.6rem] text-ink-subtle', text: index < 2 ? 'base' : 'prev + prev2' }),
          ),
        ),
      ),
    );
    memoHost.replaceChildren();
    resultStat.set(values[n]!);
    callsStat.set(n);
    depthStat.set(1);
    growthStat.set('linear · O(1) space');
    currentStat.set('—');
    return;
  }

  const memoStats = { calls: 0 };
  if (mode === 'naive') {
    root = buildNaive(n);
    callOrder = collect(root);
    resultStat.set(root.value);
    callsStat.set(fibCallCount(n));
    depthStat.set(maxStackDepth(n));
    growthStat.set('exponential · φⁿ');
    drawTree(root, callOrder);
  } else {
    const memo = new Array<number>(n + 1).fill(-1);
    root = buildMemo(n, memo, memoStats);
    callOrder = collect(root);
    resultStat.set(fibonacciMemo(n));
    callsStat.set(memoStats.calls);
    depthStat.set(n);
    growthStat.set('linear · O(n) space');
    drawTree(root, callOrder);
  }

  currentStat.set('—');
  updateStep();
}

const nControl = range({
  label: 'n',
  min: 2,
  max: 8,
  value: n,
  format: (value) => `fib(${value})`,
  onInput: (value) => {
    n = value;
    rebuild();
  },
});

const modeControl = segmented(
  [
    { value: 'naive', label: 'Naive' },
    { value: 'memo', label: 'Memoized' },
    { value: 'iter', label: 'Iterative' },
  ],
  mode,
  (value) => {
    mode = value;
    rebuild();
  },
);

const recurrenceHost = h('div', { class: 'flex flex-col gap-1' });

function renderRecurrence(): void {
  const sizes = [8, 16, 32, 64];
  const max = recurrenceCost(2, 2, 64, (size) => size);

  recurrenceHost.replaceChildren(
    h(
      'div',
      { class: 'grid grid-cols-[3rem_1fr_1fr] items-center gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle' },
      h('span', { text: 'n' }),
      h('span', { text: 'T(n) = 2T(n/2) + n' }),
      h('span', { class: 'text-right', text: 'n log₂ n' }),
    ),
    ...sizes.flatMap((size) => {
      const cost = recurrenceCost(2, 2, size, (value) => value);
      const bound = size * Math.log2(size);
      return [
        h('span', { class: 'mono text-xs', text: String(size) }),
        h(
          'div',
          { class: 'h-4 overflow-hidden rounded bg-surface-muted' },
          h('div', { class: 'h-full rounded bg-brand', style: { width: `${(cost / max) * 100}%` } }),
        ),
        h('span', { class: 'mono text-right text-xs text-ink-muted', text: `${formatNumber(cost)} · ${formatNumber(bound)}` }),
      ];
    }),
  );
}

const controls = h(
  'div',
  { class: 'flex flex-wrap items-end gap-3' },
  nControl.root,
  modeControl.root,
  playButton,
  button('Step', () => {
    stop();
    if (step < callOrder.length - 1) {
      step++;
      updateStep();
    }
  }),
  button('Reset', () => {
    stop();
    step = -1;
    updateStep();
  }),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-4' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-5' }, resultStat.root, callsStat.root, depthStat.root, growthStat.root, currentStat.root),
  treeHost,
  memoHost,
  h('div', { class: 'h-px bg-border' }),
  h(
    'section',
    { class: 'flex flex-col gap-2' },
    h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'Merge-sort recurrence, evaluated' }),
    recurrenceHost,
  ),
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Naive: the tree repeats fib(3), fib(2), and fib(1) many times. Calls grow like φⁿ.' }),
    h('li', { text: 'Memoized: orange nodes are cache hits — the subtree is not rebuilt.' }),
    h('li', { text: 'Stack depth is the tree height, not the call count. Naive fib(8) makes 67 calls but only 8 frames.' }),
    h('li', { text: 'The recurrence evaluator agrees with the closed form up to the floor in n/2.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch04-recursion-and-recurrences'),
  summary: 'Watch the recursion tree collapse under memoization, then compare its cost with the merge-sort recurrence.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

renderRecurrence();
rebuild();
