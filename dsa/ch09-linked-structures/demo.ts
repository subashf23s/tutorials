import lesson from 'virtual:lesson/ch09-linked-structures';
import { DoublyLinkedList, LRUCache, SinglyLinkedList } from '../src/structures/linked-list';
import { hashString } from '../src/structures/hash';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, h, s, stat } from '../src/site/ui';

const list = new SinglyLinkedList<number>();
const double = new DoublyLinkedList<number>();
const cache = new LRUCache<string, number>(3, hashString);

let clock = 0;

const listHost = h('div', { class: 'w-full overflow-x-auto' });
const cacheHost = h('div', { class: 'flex flex-col gap-2' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'Every node owns one value and one next pointer.' });
const lengthStat = stat('Length', 0);
const headStat = stat('Head', '—');
const tailStat = stat('Tail', '—');
const hitsStat = stat('Hits', 0);
const missesStat = stat('Misses', 0);
const evictionsStat = stat('Evictions', 0);

function drawList(): void {
  const items = list.toArray();
  if (items.length === 0) {
    listHost.replaceChildren(
      h('div', { class: 'rounded border border-dashed border-border p-6 text-center text-sm text-ink-subtle', text: 'Empty list · head = tail = null' }),
    );
    return;
  }

  const width = Math.max(320, items.length * 78 + 40);
  const svg = s('svg', { viewBox: `0 0 ${width} 104`, class: 'h-auto w-full min-w-[320px]', role: 'img', 'aria-label': `Singly linked list with ${items.length} nodes` });

  items.forEach((value, index) => {
    const x = 20 + index * 78;
    svg.append(
      s('rect', { x, y: 32, width: 56, height: 38, rx: 6, fill: 'var(--color-brand-soft)', stroke: 'var(--color-brand)', 'stroke-width': '1.4' }),
      s('text', { x: x + 28, y: 56, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'var(--color-ink)', text: String(value) }),
      s('text', { x: x + 28, y: 88, 'text-anchor': 'middle', 'font-size': '8', fill: 'var(--color-ink-subtle)', text: `node ${index}` }),
    );

    if (index < items.length - 1) {
      svg.append(
        s('line', { x1: x + 56, y1: 51, x2: x + 72, y2: 51, stroke: 'var(--color-border-strong)', 'stroke-width': '1.5' }),
        s('path', { d: `M ${x + 68} 47 L ${x + 74} 51 L ${x + 68} 55`, fill: 'none', stroke: 'var(--color-border-strong)', 'stroke-width': '1.5' }),
      );
    } else {
      svg.append(
        s('line', { x1: x + 56, y1: 51, x2: x + 72, y2: 51, stroke: 'var(--color-border-strong)', 'stroke-width': '1.5', 'stroke-dasharray': '3 3' }),
        s('text', { x: x + 74, y: 55, 'font-size': '9', fill: 'var(--color-ink-subtle)', text: 'null' }),
      );
    }
  });

  svg.append(
    s('text', { x: 20, y: 20, 'font-size': '9', 'font-weight': '700', fill: 'var(--color-brand-strong)', text: 'head ↓' }),
    s('text', { x: 20 + (items.length - 1) * 78 + 28, y: 100, 'text-anchor': 'middle', 'font-size': '9', 'font-weight': '700', fill: 'var(--color-brand-strong)', text: '↑ tail' }),
  );

  listHost.replaceChildren(svg);
}

function drawCache(): void {
  const entries = cache.entries();
  cacheHost.replaceChildren(
    h('div', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'Recency · most recent first' }),
    entries.length === 0
      ? h('p', { class: 'text-sm text-ink-subtle', text: 'Cache empty' })
      : h(
          'div',
          { class: 'flex flex-wrap gap-2' },
          ...entries.map((entry, index) =>
            h(
              'div',
              { class: `mono flex items-center gap-2 rounded border px-2 py-1 text-xs ${index === 0 ? 'border-brand bg-brand-soft' : 'border-border bg-surface-muted'}` },
              h('span', { class: 'font-bold', text: entry[0] }),
              h('span', { class: 'text-ink-muted', text: `=${entry[1]}` }),
              index === 0 ? h('span', { class: 'text-[0.58rem] uppercase text-brand-strong', text: 'MRU' }) : null,
            ),
          ),
        ),
    h('div', { class: 'text-[0.68rem] mt-1 text-ink-subtle', text: `Hash bucket → doubly linked node. Eviction removes the tail entry in O(1).` }),
  );
}

function refresh(note?: string): void {
  drawList();
  drawCache();
  lengthStat.set(list.length);
  headStat.set(list.first?.value ?? '—');
  tailStat.set(list.last?.value ?? '—');
  hitsStat.set(cache.stats.hits);
  missesStat.set(cache.stats.misses);
  evictionsStat.set(cache.stats.evictions);
  if (note) message.textContent = note;
}

function nextValue(): number {
  clock += 1;
  return clock * 7 % 97;
}

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h(
    'div',
    { class: 'flex flex-wrap items-center gap-2' },
    button('Push front', () => {
      const value = nextValue();
      list.pushFront(value);
      refresh(`pushFront(${value}) allocates one node and moves the head. O(1).`);
    }),
    button('Push back', () => {
      const value = nextValue();
      list.pushBack(value);
      refresh(`pushBack(${value}) uses the tail pointer. O(1).`);
    }),
    button('Pop front', () => {
      const value = list.removeFirst();
      refresh(value === undefined ? 'List is empty.' : `removeFirst() unlinked ${value}. O(1).`);
    }),
    button('Pop back', () => {
      const value = list.removeLast();
      refresh(value === undefined ? 'List is empty.' : `removeLast() returned ${value} in O(n): singly linked nodes cannot walk back.`);
    }),
    button('Reverse', () => {
      list.reverse();
      refresh('reverse() rewired every next pointer once; head and tail swapped. O(n).');
    }),
    button('Clear', () => {
      list.clear();
      refresh('clear() drops head, tail, and count. The nodes are garbage now.');
    }),
  ),
  h(
    'div',
    { class: 'flex flex-wrap items-center gap-2' },
    ...['A', 'B', 'C', 'D', 'E'].map((key) =>
      button(`Access ${key}`, () => {
        const value = cache.get(key);
        if (value === undefined) {
          const inserted = clock * 11 % 89;
          cache.set(key, inserted);
          refresh(`Miss on ${key}; inserted ${inserted}. If full, the LRU tail was evicted.`);
        } else {
          refresh(`Hit on ${key} = ${value}; the entry moved to the front. O(1).`);
        }
      }),
    ),
    button('Reset cache', () => {
      cache.clear();
      refresh('Cache cleared.');
    }),
  ),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-3 gap-2 sm:grid-cols-6' }, lengthStat.root, headStat.root, tailStat.root, hitsStat.root, missesStat.root, evictionsStat.root),
  listHost,
  cacheHost,
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'A singly linked tail pointer makes pushBack O(1) but removeLast O(n); a doubly linked list fixes that at one extra pointer per node.' }),
    h('li', { text: 'The LRU cache stores the list node inside the hash entry, so a hit can unlink and reinsert in O(1) without a search.' }),
    h('li', { text: 'The cache evicts the tail, not the least recently set key. Access order is the whole policy.' }),
    h('li', { text: 'Sentinels remove null checks at the ends; the doubly linked list here is a sentinel ring even when it looks like a line.' }),
  ),
);

function seed(): void {
  for (const value of [3, 5, 8]) list.pushBack(value);
  for (const value of [3, 5, 8]) double.pushBack(value);
  cache.set('A', 11);
  cache.set('B', 22);
  cache.set('C', 33);
  cache.get('A');
  refresh('Seeded a 3-node list and an LRU cache with capacity 3.');
}

mountChapter({
  chapter: chapterFromId('ch09-linked-structures'),
  summary: 'Rewire a singly linked list and drive an LRU cache whose hash entries point straight at list nodes.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

seed();
