import lesson from 'virtual:lesson/ch12-balanced-trees';
import { AVLTree, type AVLNode } from '../src/structures/avl';
import { RedBlackTree, type RBNode } from '../src/structures/red-black';
import { Treap, type TreapNode } from '../src/structures/treap';
import { numberComparator } from '../src/core/comparator';
import { hashNumber } from '../src/structures/hash';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, h, range, s, segmented, stat } from '../src/site/ui';

type Structure = 'avl' | 'rb' | 'treap';

interface Shape {
  value: number;
  left: Shape | null;
  right: Shape | null;
  red?: boolean;
  priority?: number;
  height?: number;
}

let structure: Structure = 'avl';
let value = 5;

const avl = new AVLTree<number>(numberComparator);
const rb = new RedBlackTree<number>(numberComparator);
const treap = new Treap<number>(numberComparator, hashNumber);

const treeHost = h('div', { class: 'w-full overflow-x-auto' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'AVL keeps heights within one; red-black keeps black height equal.' });
const sizeStat = stat('Size', 0);
const heightStat = stat('Height', 0);
const boundStat = stat('Height bound', '—');
const rotationStat = stat('Rotations', 0);
const comparisonStat = stat('Comparisons', 0);
const validStat = stat('Invariant', '—');

const SEED = [8, 3, 10, 1, 6, 14, 4, 7, 13, 12];

function avlShape(node: AVLNode<number> | null): Shape | null {
  if (!node) return null;
  return { value: node.value, left: avlShape(node.left), right: avlShape(node.right), height: node.height };
}

function rbShape(node: RBNode<number> | null): Shape | null {
  if (!node) return null;
  return { value: node.value, left: rbShape(node.left), right: rbShape(node.right), red: node.color === 'red' };
}

function treapShape(node: TreapNode<number> | null): Shape | null {
  if (!node) return null;
  return { value: node.value, left: treapShape(node.left), right: treapShape(node.right), priority: node.priority };
}

function currentShape(): Shape | null {
  if (structure === 'avl') return avlShape(avl.root);
  if (structure === 'rb') return rbShape(rb.root);
  return treapShape(treap.root);
}

function currentStats(): { size: number; height: number; rotations: number; comparisons: number; valid: boolean } {
  if (structure === 'avl') {
    return { size: avl.size, height: avl.height(), rotations: avl.stats.rotations, comparisons: avl.stats.comparisons, valid: avl.isValid() };
  }
  if (structure === 'rb') {
    return { size: rb.size, height: rb.height(), rotations: rb.stats.rotations, comparisons: rb.stats.comparisons, valid: rb.isValid() };
  }
  return { size: treap.size, height: treap.height(), rotations: treap.stats.rotations, comparisons: treap.stats.comparisons, valid: treap.isValid() };
}

function drawTree(): void {
  const root = currentShape();
  if (!root) {
    treeHost.replaceChildren(h('div', { class: 'rounded border border-dashed border-border p-8 text-center text-sm text-ink-subtle', text: 'Empty tree' }));
    return;
  }

  interface Placed {
    shape: Shape;
    x: number;
    y: number;
  }

  const placed: Placed[] = [];
  let column = 0;
  let maxDepth = 0;

  const visit = (node: Shape, depth: number): void => {
    maxDepth = Math.max(maxDepth, depth);
    if (node.left) visit(node.left, depth + 1);
    placed.push({ shape: node, x: column * 54 + 30, y: depth * 62 + 30 });
    column++;
    if (node.right) visit(node.right, depth + 1);
  };
  visit(root, 0);

  const width = Math.max(320, column * 54 + 60);
  const height = (maxDepth + 1) * 62 + 46;
  const svg = s('svg', { viewBox: `0 0 ${width} ${height}`, class: 'h-auto w-full min-w-[320px]', role: 'img', 'aria-label': `${structure} tree with ${column} nodes` });

  const lookup = new Map<number, Placed>();
  for (const entry of placed) lookup.set(entry.shape.value, entry);

  for (const entry of placed) {
    for (const child of [entry.shape.left, entry.shape.right]) {
      if (!child) continue;
      const target = lookup.get(child.value);
      if (!target) continue;
      svg.append(
        s('line', {
          x1: entry.x,
          y1: entry.y + 14,
          x2: target.x,
          y2: target.y - 14,
          stroke: 'var(--color-border-strong)',
          'stroke-width': '1.2',
        }),
      );
    }
  }

  for (const entry of placed) {
    const { shape, x, y } = entry;
    let fill = 'var(--color-surface-raised)';
    let stroke = 'var(--color-border-strong)';
    let textColor = 'var(--color-ink)';

    if (structure === 'rb') {
      if (shape.red) {
        fill = 'var(--color-danger-soft)';
        stroke = 'var(--color-danger)';
      } else {
        fill = 'var(--color-ink)';
        stroke = 'var(--color-ink)';
        textColor = 'var(--color-surface-raised)';
      }
    } else if (structure === 'avl') {
      fill = 'var(--color-brand-soft)';
      stroke = 'var(--color-brand)';
    } else {
      fill = 'var(--color-warning-soft)';
      stroke = 'var(--color-warning)';
    }

    svg.append(
      s('circle', { cx: x, cy: y, r: 15, fill, stroke, 'stroke-width': '1.3' }),
      s('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '700', fill: textColor, text: String(shape.value) }),
    );

    if (structure === 'treap' && shape.priority !== undefined) {
      svg.append(s('text', { x, y: y + 27, 'text-anchor': 'middle', 'font-size': '7', fill: 'var(--color-ink-subtle)', text: `p=${shape.priority}` }));
    } else if (structure === 'avl') {
      const leftHeight = shape.left?.height ?? 0;
      const rightHeight = shape.right?.height ?? 0;
      const balance = leftHeight - rightHeight;
      svg.append(s('text', { x, y: y + 27, 'text-anchor': 'middle', 'font-size': '7', fill: 'var(--color-ink-subtle)', text: `bf=${balance}` }));
    }
  }

  treeHost.replaceChildren(svg);
}

function refresh(note?: string): void {
  const stats = currentStats();
  const bound = structure === 'treap' ? 4 * Math.log2(stats.size + 2) + 2 : 2 * Math.log2(stats.size + 2) + 1;
  sizeStat.set(stats.size);
  heightStat.set(stats.height);
  boundStat.set(`${bound.toFixed(1)} max`);
  rotationStat.set(stats.rotations);
  comparisonStat.set(stats.comparisons);
  validStat.set(stats.valid ? 'valid' : 'BROKEN');
  drawTree();
  if (note) message.textContent = note;
}

function insertCurrent(next: number): boolean {
  if (structure === 'avl') return avl.insert(next);
  if (structure === 'rb') return rb.insert(next);
  return treap.insert(next);
}

function deleteCurrent(next: number): boolean {
  if (structure === 'avl') return avl.delete(next);
  if (structure === 'treap') return treap.delete(next);
  return false;
}

function reset(): void {
  avl.clear();
  rb.clear();
  treap.clear();
  avl.stats.rotations = 0;
  avl.stats.comparisons = 0;
  rb.stats.rotations = 0;
  rb.stats.recolours = 0;
  rb.stats.comparisons = 0;
  treap.stats.rotations = 0;
  treap.stats.comparisons = 0;
  for (const item of SEED) {
    avl.insert(item);
    rb.insert(item);
    treap.insert(item);
  }
  refresh(`Reset all three trees to the same ${SEED.length} keys.`);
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

const structureControl = segmented(
  [
    { value: 'avl', label: 'AVL' },
    { value: 'rb', label: 'Red-black' },
    { value: 'treap', label: 'Treap' },
  ],
  structure,
  (next) => {
    structure = next;
    refresh(`${next} selected: same keys, different balance rule.`);
  },
);

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h(
    'div',
    { class: 'flex flex-wrap items-center gap-2' },
    button('Insert', () => {
      const inserted = insertCurrent(value);
      const stats = currentStats();
      refresh(inserted ? `insert(${value}) rebalanced on the way back up; height=${stats.height}, rotations=${stats.rotations}.` : `${value} already exists.`);
    }),
    button('Delete', () => {
      if (structure === 'rb') {
        message.textContent = 'Red-black deletion is intentionally out of scope; the lesson explains the case analysis.';
        return;
      }
      const removed = deleteCurrent(value);
      refresh(removed ? `delete(${value}) rebalanced the affected path; height=${currentStats().height}.` : `${value} is not in the tree.`);
    }),
    button('Insert 1–20', () => {
      for (let item = 1; item <= 20; item++) insertCurrent(item);
      const stats = currentStats();
      refresh(`Sequential inserts: height=${stats.height}, rotations=${stats.rotations}, bound=${stats.height <= 2 * Math.log2(stats.size + 2) + 1 ? 'met' : 'missed'}.`);
    }),
    button('Reset', reset),
  ),
  h('div', { class: 'flex flex-wrap items-end gap-2' }, valueControl.root, structureControl.root),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6' }, sizeStat.root, heightStat.root, boundStat.root, rotationStat.root, comparisonStat.root, validStat.root),
  treeHost,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Sequential inserts are the adversarial case for a plain BST. Insert 1–20 and compare the height to the bound.' }),
    h('li', { text: 'AVL nodes store heights, so delete can rebalance every ancestor on the way back. Red-black deletion is the case analysis the lesson skips.' }),
    h('li', { text: 'Red-black trees allow taller, bushier shapes but fewer rotations on insert. The black-height rule is what bounds lookup.' }),
    h('li', { text: 'A treap is a BST plus a heap on random priorities. Its expected height is O(log n) with no stored balance factor.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch12-balanced-trees'),
  summary: 'Insert the same keys into AVL, red-black, and treap shapes and compare height, rotations, and invariants.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

reset();
