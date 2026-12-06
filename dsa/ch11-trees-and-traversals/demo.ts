import lesson from 'virtual:lesson/ch11-trees-and-traversals';
import {
  BinarySearchTree,
  inorder,
  inorderIterative,
  levelOrder,
  postorder,
  postorderIterative,
  preorder,
  preorderIterative,
  type TreeNode,
} from '../src/structures/binary-tree';
import { numberComparator } from '../src/core/comparator';
import type { TraceEvent } from '../src/core/trace';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { Stepper } from '../src/site/stepper';
import { button, h, range, s, segmented, stat } from '../src/site/ui';

type Order = 'pre' | 'in' | 'post' | 'level';
type Mode = 'recursive' | 'iterative';

let order: Order = 'in';
let mode: Mode = 'recursive';
let value = 5;
let stepper: Stepper | null = null;

const tree = new BinarySearchTree<number>(numberComparator);

const treeHost = h('div', { class: 'w-full overflow-x-auto' });
const orderHost = h('div', { class: 'flex flex-wrap gap-1' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'In-order traversal of a BST is sorted.' });
const sizeStat = stat('Size', 0);
const heightStat = stat('Height', 0);
const minStat = stat('Min', '—');
const maxStat = stat('Max', '—');
const validStat = stat('BST invariant', '—');
const stepStat = stat('Step', '0 / 0');

let activeValue: number | null = null;
let visited = new Set<number>();

const playButton = button('Play traversal', () => {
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

function traversal(): number[] {
  const root = tree.root;
  if (order === 'pre') return mode === 'recursive' ? preorder(root) : preorderIterative(root);
  if (order === 'in') return mode === 'recursive' ? inorder(root) : inorderIterative(root);
  if (order === 'post') return mode === 'recursive' ? postorder(root) : postorderIterative(root);
  return levelOrder(root);
}

function drawTree(): void {
  const root = tree.root;
  if (!root) {
    treeHost.replaceChildren(h('div', { class: 'rounded border border-dashed border-border p-8 text-center text-sm text-ink-subtle', text: 'Empty tree' }));
    return;
  }

  interface Positioned {
    node: TreeNode<number>;
    x: number;
    y: number;
  }

  const positions: Positioned[] = [];
  let column = 0;
  let maxDepth = 0;

  const place = (node: TreeNode<number>, depth: number): void => {
    maxDepth = Math.max(maxDepth, depth);
    if (node.left) place(node.left, depth + 1);
    positions.push({ node, x: column * 52 + 30, y: depth * 58 + 30 });
    column++;
    if (node.right) place(node.right, depth + 1);
  };
  place(root, 0);

  const width = Math.max(320, column * 52 + 60);
  const height = (maxDepth + 1) * 58 + 40;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, class: 'h-auto w-full min-w-[320px]', role: 'img', 'aria-label': `Binary search tree with ${tree.size} nodes` });

  const lookup = new Map<number, Positioned>();
  for (const position of positions) lookup.set(position.node.value, position);

  for (const position of positions) {
    const { node } = position;
    for (const child of [node.left, node.right]) {
      if (!child) continue;
      const target = lookup.get(child.value);
      if (!target) continue;
      svg.append(
        s('line', {
          x1: position.x,
          y1: position.y + 13,
          x2: target.x,
          y2: target.y - 13,
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.2',
        }),
      );
    }
  }

  for (const position of positions) {
    const { node, x, y } = position;
    const isActive = activeValue === node.value;
    const wasVisited = visited.has(node.value);
    const fill = isActive ? 'var(--color-brand)' : wasVisited ? 'var(--color-success-soft)' : 'var(--color-surface-raised)';
    const stroke = isActive ? 'var(--color-brand-strong)' : wasVisited ? 'var(--color-success)' : 'var(--color-border-strong)';
    svg.append(
      s('circle', { cx: x, cy: y, r: 15, fill, stroke, 'stroke-width': isActive ? '2.5' : '1.2' }),
      s('text', {
        x,
        y: y + 4,
        'text-anchor': 'middle',
        'font-size': '10',
        'font-weight': '700',
        fill: isActive ? 'white' : 'var(--color-ink)',
        text: String(node.value),
      }),
    );
  }

  treeHost.replaceChildren(svg);
}

function refresh(note?: string): void {
  const sequence = traversal();
  sizeStat.set(tree.size);
  heightStat.set(tree.height());
  minStat.set(tree.min() ?? '—');
  maxStat.set(tree.max() ?? '—');
  validStat.set(tree.isValid() ? 'valid' : 'BROKEN');
  orderHost.replaceChildren(
    ...sequence.map((item) => h('span', { class: 'chip mono', text: String(item) })),
    ...(sequence.length === 0 ? [h('span', { class: 'text-xs text-ink-subtle', text: 'empty traversal' })] : []),
  );
  activeValue = null;
  visited = new Set();
  drawTree();
  buildStepper(sequence);
  if (note) message.textContent = note;
}

function buildStepper(sequence: readonly number[]): void {
  stepper?.destroy();
  const events: TraceEvent[] = sequence.map((item, index) => ({
    type: order,
    message: `${order === 'level' ? 'Level order' : `${order}order`} visit ${index + 1}/${sequence.length}: ${item}`,
    meta: { value: item, index },
  }));
  stepStat.set(`0 / ${events.length}`);
  stepper = new Stepper(events, {
    interval: 420,
    onRender: (event) => {
      if (!event) {
        activeValue = null;
        visited = new Set();
      } else {
        activeValue = Number(event.meta?.value);
        visited = new Set(sequence.slice(0, Number(event.meta?.index ?? 0)));
        message.textContent = event.message;
      }
      drawTree();
      stepStat.set(`${Math.max(0, (stepper?.position ?? -1) + 1)} / ${events.length}`);
    },
    onEnd: () => {
      playButton.textContent = 'Play';
    },
  });
  playButton.textContent = 'Play';
}

const valueControl = range({
  label: 'Value',
  min: 0,
  max: 30,
  value,
  onInput: (next) => {
    value = next;
  },
});

const orderControl = segmented(
  [
    { value: 'pre', label: 'Preorder' },
    { value: 'in', label: 'Inorder' },
    { value: 'post', label: 'Postorder' },
    { value: 'level', label: 'Level order' },
  ],
  order,
  (next) => {
    order = next;
    refresh(`${next}order traversal selected.`);
  },
);

const modeControl = segmented(
  [
    { value: 'recursive', label: 'Recursive' },
    { value: 'iterative', label: 'Iterative' },
  ],
  mode,
  (next) => {
    mode = next;
    refresh(`${next} traversal: same order, different stack ownership.`);
  },
);

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h(
    'div',
    { class: 'flex flex-wrap items-center gap-2' },
    button('Insert', () => {
      const inserted = tree.insert(value);
      refresh(inserted ? `insert(${value}) walked the search path and linked a new leaf.` : `${value} is already in the tree; the duplicate was rejected.`);
    }),
    button('Delete', () => {
      const removed = tree.delete(value);
      refresh(removed ? `delete(${value}) handled the leaf / one-child / two-child case.` : `${value} is not in the tree.`);
    }),
    button('Insert 20 random', () => {
      let count = 0;
      for (let candidate = 0; candidate < 64 && count < 20; candidate += 2) {
        if (tree.insert((candidate * 7) % 61)) count++;
      }
      refresh(`Inserted ${count} deterministic keys; height=${tree.height()} for ${tree.size} nodes.`);
    }),
    button('Clear', () => {
      tree.clear();
      refresh('Tree cleared.');
    }),
  ),
  h('div', { class: 'flex flex-wrap items-end gap-2' }, valueControl.root, orderControl.root, modeControl.root),
  h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, stepButton, resetButton),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-3 gap-2 sm:grid-cols-6' }, sizeStat.root, heightStat.root, minStat.root, maxStat.root, validStat.root, stepStat.root),
  treeHost,
  orderHost,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'In-order traversal of a valid BST is sorted. That equality is the clearest invariant test in the chapter.' }),
    h('li', { text: 'Iterative inorder uses an explicit stack; the call stack was already a stack, so the order cannot change.' }),
    h('li', { text: 'Delete with two children replaces the node with its successor and transplants the successor’s right child.' }),
    h('li', { text: 'Insert 20 random keys: a plain BST can get tall. Chapter 12 adds rotations to bound that height.' }),
  ),
);

for (const item of [8, 3, 10, 1, 6, 14, 4, 7, 13]) tree.insert(item);

mountChapter({
  chapter: chapterFromId('ch11-trees-and-traversals'),
  summary: 'Step through all four traversals of a BST, then insert and delete while watching the invariant and height.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

refresh('Seeded a 9-node BST. Inorder traversal reads the keys in sorted order.');
