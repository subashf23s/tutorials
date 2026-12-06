import lesson from 'virtual:lesson/ch10-stacks-queues-deques';
import { MinStack, RingBuffer, TwoStackQueue, slidingWindowMax } from '../src/structures/ring-buffer';
import { numberComparator } from '../src/core/comparator';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, h, range, stat } from '../src/site/ui';

const ring = new RingBuffer<number>(6);
const queue = new TwoStackQueue<number>();
const minStack = new MinStack<number>(numberComparator);
const windowValues = [4, 2, 12, 3, 8, 1, 9, 6, 5, 11, 7, 10];

let windowSize = 3;
let clock = 0;

const ringHost = h('div', { class: 'flex flex-col gap-2' });
const queueHost = h('div', { class: 'flex flex-col gap-2' });
const stackHost = h('div', { class: 'flex flex-col gap-2' });
const windowHost = h('div', { class: 'flex flex-col gap-2' });
const message = h('p', { class: 'min-h-10 text-sm leading-relaxed text-ink-muted', text: 'Push and pop to watch the ring wrap.' });

const ringStat = stat('Ring size', 0);
const startStat = stat('Start', 0);
const transferStat = stat('Transfers', 0);
const queueStat = stat('Queue size', 0);
const stackStat = stat('Stack size', 0);
const minStat = stat('Minimum', '—');
const windowStat = stat('Windows', 0);

function chip(value: number | undefined, tone = ''): HTMLElement {
  return h('div', {
    class: `mono flex h-10 min-w-10 items-center justify-center rounded border px-2 text-sm ${tone || 'border-border bg-surface-muted text-ink-muted'}`,
    text: value === undefined ? '·' : String(value),
  });
}

function drawRing(): void {
  const items = ring.toArray();
  ringHost.replaceChildren(
    h('div', { class: 'flex items-center justify-between gap-2' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: `capacity ${ring.capacity}` }), h('span', { class: 'chip mono', text: ring.isFull ? 'full' : ring.isEmpty ? 'empty' : `${ring.size}/${ring.capacity}` })),
    h(
      'div',
      { class: 'flex flex-wrap gap-1' },
      ...items.map((value, index) => chip(value, index === 0 ? 'border-brand bg-brand text-white' : 'border-border bg-surface-raised text-ink')),
      ...(items.length === 0 ? [h('span', { class: 'text-sm text-ink-subtle', text: 'no elements' })] : []),
    ),
    h('p', { class: 'mono text-[0.68rem] text-ink-subtle', text: `logical [0] is physical slot ${ring.start}; next push writes slot ${ring.end}` }),
  );
}

function drawQueue(): void {
  const items = queue.toArray();
  queueHost.replaceChildren(
    h('div', { class: 'flex items-center justify-between gap-2' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'front → back' }), h('span', { class: 'chip mono', text: `${queue.transfers} transfers` })),
    h(
      'div',
      { class: 'flex flex-wrap items-center gap-1' },
      ...items.map((value, index) => chip(value, index === 0 ? 'border-brand bg-brand text-white' : 'border-border bg-surface-raised text-ink')),
      ...(items.length === 0 ? [h('span', { class: 'text-sm text-ink-subtle', text: 'empty' })] : []),
    ),
    h('p', { class: 'mono text-[0.68rem] text-ink-subtle', text: 'dequeue drains the outbox; when it is empty, the inbox is reversed into it once.' }),
  );
}

function drawStack(): void {
  const items = minStack.toArray();
  const minimum = minStack.getMin();
  stackHost.replaceChildren(
    h('div', { class: 'flex items-center justify-between gap-2' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'top → bottom' }), h('span', { class: 'chip mono', text: minimum === undefined ? 'no min' : `min ${minimum}` })),
    h(
      'div',
      { class: 'flex flex-wrap gap-1' },
      ...items
        .slice()
        .reverse()
        .map((value, index) => chip(value, index === 0 ? 'border-brand bg-brand text-white' : value === minimum ? 'border-warning bg-warning-soft text-ink' : 'border-border bg-surface-raised text-ink')),
      ...(items.length === 0 ? [h('span', { class: 'text-sm text-ink-subtle', text: 'empty' })] : []),
    ),
    h('p', { class: 'mono text-[0.68rem] text-ink-subtle', text: 'the auxiliary stack stores the minimum so far, duplicates included.' }),
  );
}

function drawWindow(): void {
  const maxima = slidingWindowMax(windowValues, windowSize);
  const cells = windowValues.map((value, index) => {
    const inFirstWindow = index < windowSize;
    return chip(value, inFirstWindow ? 'border-brand bg-brand-soft text-brand-strong' : 'border-border bg-surface-muted text-ink-muted');
  });
  windowHost.replaceChildren(
    h('div', { class: 'flex items-center justify-between gap-2' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: `k = ${windowSize}` }), h('span', { class: 'chip mono', text: `${maxima.length} windows` })),
    h('div', { class: 'flex flex-wrap gap-1' }, ...cells),
    h('div', { class: 'flex flex-wrap gap-1' }, ...maxima.map((value, index) => chip(value, index === 0 ? 'border-success bg-success-soft text-ink' : 'border-success bg-success-soft text-ink'))),
    h('p', { class: 'mono text-[0.68rem] text-ink-subtle', text: 'top row: input · bottom row: max of each window' }),
  );
}

function refresh(note?: string): void {
  drawRing();
  drawQueue();
  drawStack();
  drawWindow();
  ringStat.set(`${ring.size}/${ring.capacity}`);
  startStat.set(ring.start);
  transferStat.set(queue.transfers);
  queueStat.set(queue.size);
  stackStat.set(minStack.size);
  minStat.set(minStack.getMin() ?? '—');
  windowStat.set(slidingWindowMax(windowValues, windowSize).length);
  if (note) message.textContent = note;
}

function nextValue(): number {
  clock += 1;
  return (clock * 13) % 41;
}

const ringControls = h(
  'div',
  { class: 'flex flex-wrap gap-2' },
  button('Push', () => {
    const value = nextValue();
    const accepted = ring.push(value);
    refresh(accepted ? `push(${value}) wrote slot ${ring.end === 0 ? ring.capacity - 1 : ring.end - 1}.` : 'push rejected: the buffer is full. Overwriting would silently lose data.');
  }),
  button('Pop', () => {
    const value = ring.pop();
    refresh(value === undefined ? 'pop on an empty ring.' : `pop() returned ${value} and advanced head.`);
  }),
  button('Clear ring', () => {
    ring.clear();
    refresh('Ring cleared: head reset to 0, slots released.');
  }),
);

const queueControls = h(
  'div',
  { class: 'flex flex-wrap gap-2' },
  button('Enqueue', () => {
    const value = nextValue();
    queue.enqueue(value);
    refresh(`enqueue(${value}) pushes onto the inbox.`);
  }),
  button('Dequeue', () => {
    const value = queue.dequeue();
    refresh(value === undefined ? 'dequeue on an empty queue.' : `dequeue() returned ${value}; transfers=${queue.transfers}.`);
  }),
  button('Clear queue', () => {
    queue.clear();
    refresh('Queue cleared and the transfer counter reset.');
  }),
);

const stackControls = h(
  'div',
  { class: 'flex flex-wrap gap-2' },
  button('Push', () => {
    const value = nextValue();
    minStack.push(value);
    refresh(`push(${value}); getMin() stays O(1).`);
  }),
  button('Pop', () => {
    const value = minStack.pop();
    refresh(value === undefined ? 'pop on an empty stack.' : `pop() returned ${value}; the old minimum is restored.`);
  }),
  button('Push duplicate min', () => {
    const minimum = minStack.getMin() ?? 3;
    minStack.push(minimum);
    refresh(`pushed a second ${minimum}; popping one copy must not lose the minimum.`);
  }),
);

const windowControls = range({
  label: 'Window size k',
  min: 1,
  max: 8,
  value: windowSize,
  onInput: (value) => {
    windowSize = value;
    refresh(`k=${value}: the monotonic deque keeps candidates only, so the scan is still O(n).`);
  },
});

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'flex flex-wrap items-center gap-2' }, ...ringControls.children, ...queueControls.children, ...stackControls.children),
  windowControls.root,
);

const panel = (title: string, subtitle: string, body: HTMLElement, actions: HTMLElement): HTMLElement =>
  h(
    'div',
    { class: 'flex min-w-0 flex-col gap-2 rounded border border-border bg-surface-raised p-3' },
    h('div', {}, h('h3', { class: 'text-sm font-bold', text: title }), h('p', { class: 'text-xs text-ink-subtle', text: subtitle })),
    body,
    actions,
  );

const stage = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7' }, ringStat.root, startStat.root, transferStat.root, queueStat.root, stackStat.root, minStat.root, windowStat.root),
  h(
    'div',
    { class: 'grid gap-3 lg:grid-cols-2' },
    panel('Ring buffer', 'fixed capacity, head plus count', ringHost, h('p', { class: 'text-xs text-ink-subtle', text: 'Push and pop from the toolbar above.' })),
    panel('Two-stack queue', 'amortized O(1) dequeue', queueHost, h('p', { class: 'text-xs text-ink-subtle', text: 'Each element crosses from inbox to outbox once.' })),
    panel('Min stack', 'O(1) minimum with a second stack', stackHost, h('p', { class: 'text-xs text-ink-subtle', text: 'Push duplicates deliberately to test the restore.' })),
    panel('Sliding window maximum', 'monotonic deque of indices', windowHost, windowControls.root),
  ),
  message,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'The ring never shifts elements. Only head and count move, so push and pop are O(1) with no reallocation.' }),
    h('li', { text: 'A rejected push is a policy decision: a bounded queue should report full rather than overwrite silently.' }),
    h('li', { text: 'The two-stack queue is O(n) for one dequeue and O(1) amortized because each element transfers at most once.' }),
    h('li', { text: 'The min stack trades O(n) extra space for O(1) queries; the duplicate-min case is where naive designs lose the minimum.' }),
    h('li', { text: 'Window maxima with a monotonic deque is O(n); each index enters and leaves the deque once.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch10-stacks-queues-deques'),
  summary: 'Drive a wrapping ring buffer, an amortized two-stack queue, a min-stack, and a monotonic-deque window scan.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

for (const value of [5, 7]) ring.push(value);
for (const value of [1, 2, 3]) queue.enqueue(value);
for (const value of [9, 4, 6]) minStack.push(value);
refresh('Seeded each structure. Try pushing past the ring capacity or popping the minimum.');
