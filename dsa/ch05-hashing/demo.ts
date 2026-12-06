import lesson from 'virtual:lesson/ch05-hashing';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, formatPercent, h, segmented, stat } from '../src/site/ui';
import { hashString } from '../src/structures/hash';
import { createHashMap, type HashMap } from '../src/structures/hash-map';
import { LinearProbeMap } from '../src/structures/open-addressing';

type HashMode = 'fnv' | 'first' | 'constant';

const hashOptions: Record<HashMode, (key: string) => number> = {
  fnv: hashString,
  first: (key) => key.charCodeAt(0) || 0,
  constant: () => 7,
};

let hashMode: HashMode = 'fnv';
const counter = new Counter();
let map: HashMap<string, number> = createHashMap<string, number>(hashOptions[hashMode], undefined, 8, counter);
let lastSearch: { key: string; found: boolean; scanned: number } | null = null;

const bucketHost = h('div', { class: 'w-full overflow-x-auto' });
const bucketGrid = h('div', { class: 'grid gap-1' });
const bucketHeading = h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'Chaining' });
const probeHost = h('div', { class: 'flex flex-col gap-2' });
const message = h('p', { class: 'text-sm text-ink-muted', text: 'Add a key, then find it. Watch which bucket it lands in.' });

const sizeStat = stat('Size', 0);
const capacityStat = stat('Capacity', 8);
const loadStat = stat('Load', '0%');
const collisionStat = stat('Collisions', 0);
const probeStat = stat('Probes', 0);
const compareStat = stat('Chain vs probe', '—');

const rng = createRng(99);
let keyCounter = 0;

function nextKey(): string {
  keyCounter++;
  return `k${keyCounter.toString().padStart(2, '0')}`;
}

function currentHash(key: string): number {
  return hashOptions[hashMode](key) >>> 0;
}

function chainScan(key: string): { found: boolean; scanned: number; bucket: number } {
  const layout = map.layout();
  const bucket = layout[currentHash(key) % map.capacity] ?? [];
  let scanned = 0;
  for (const entry of bucket) {
    scanned++;
    if (entry[0] === key) return { found: true, scanned, bucket: currentHash(key) % map.capacity };
  }
  return { found: false, scanned, bucket: currentHash(key) % map.capacity };
}

function renderBuckets(): void {
  const layout = map.layout();
  bucketGrid.style.gridTemplateColumns = `repeat(${Math.max(1, layout.length)}, minmax(4.5rem, 1fr))`;
  const highlightBucket = lastSearch ? currentHash(lastSearch.key) % map.capacity : -1;

  bucketGrid.replaceChildren(
    ...layout.map((bucket, index) => {
      const entries = bucket.map(([key, value]) =>
        h('div', {
          class: `flex items-center justify-between gap-1 rounded border px-1.5 py-1 text-[0.68rem] ${
            lastSearch?.key === key || lastSearch?.found === false && index === highlightBucket
              ? 'border-brand bg-brand-soft text-brand-strong'
              : 'border-border bg-surface-muted text-ink-muted'
          }`,
          title: `${key} → ${value}`,
        },
          h('span', { class: 'mono truncate font-bold', text: key }),
          h('span', { class: 'mono text-ink-subtle', text: String(value) }),
        ),
      );

      return h(
        'div',
        { class: 'flex flex-col gap-1' },
        h('div', {
          class: `mono text-center text-[0.6rem] font-bold ${
            index === highlightBucket ? 'text-brand' : 'text-ink-subtle'
          }`,
          text: String(index),
        }),
        h(
          'div',
          { class: `min-h-14 rounded border p-1 ${index === highlightBucket ? 'border-brand bg-brand-soft/30' : 'border-border bg-surface-raised'}` },
          ...(entries.length > 0 ? entries : [h('span', { class: 'text-[0.62rem] text-ink-subtle', text: '·' })]),
        ),
      );
    }),
  );
}

function renderProbe(): void {
  const entries = map.entries();
  const bigEnough = Math.max(16, entries.length * 2);
  let capacity = 1;
  while (capacity < bigEnough) capacity *= 2;

  const linear = new LinearProbeMap<string, number>(hashOptions[hashMode], undefined, capacity);
  for (const [key, value] of entries) linear.set(key, value);

  const slots = linear.slots();
  const probe = lastSearch ? linear.probeSequence(lastSearch.key) : [];
  const lastProbe = probe[probe.length - 1];

  probeHost.replaceChildren(
    h(
      'div',
      { class: 'flex items-baseline justify-between gap-2' },
      h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'Open addressing · same keys' }),
      h('p', { class: 'mono text-[0.68rem] text-ink-subtle', text: `${linear.capacity} slots · ${formatPercent(linear.loadFactor, 0)} load` }),
    ),
    h(
      'div',
      { class: 'flex flex-wrap gap-[3px]' },
      ...slots.map((slot) => {
        const occupied = slot.state === 'used';
        const probeIndex = probe.indexOf(slot.index);
        return h(
          'div',
          {
            class: `mono flex h-12 min-w-10 flex-col items-center justify-center rounded border text-[0.58rem] ${
              probeIndex >= 0
                ? slot.index === lastProbe && lastSearch ? 'border-brand bg-brand text-white' : 'border-brand bg-brand-soft text-brand-strong'
                : slot.state === 'used'
                  ? 'border-border bg-surface-muted text-ink-muted'
                  : 'border-dashed border-border text-ink-subtle'
            }`,
            title: slot.state === 'used' ? `${String(slot.key)} → ${String(slot.value)}` : slot.state,
          },
          h('span', { class: 'font-bold', text: occupied ? String(slot.key) : slot.state === 'tombstone' ? '×' : '·' }),
          h('span', { class: 'opacity-70', text: String(slot.index) }),
        );
      }),
    ),
    h('p', {
      class: 'text-xs leading-relaxed text-ink-subtle',
      text: 'The probe sequence walks to the first empty slot. Tombstones would be skipped, not treated as empty.',
    }),
  );

  if (lastSearch) {
    const chain = chainScan(lastSearch.key);
    compareStat.set(`${chain.scanned} / ${Math.max(1, probe.length)}`);
  } else {
    compareStat.set('—');
  }
}

function render(): void {
  renderBuckets();
  renderProbe();

  bucketHeading.textContent = `Chaining · ${map.capacity} buckets`;
  sizeStat.set(map.size);
  capacityStat.set(map.capacity);
  loadStat.set(formatPercent(map.loadFactor, 0));
  collisionStat.set(map.stats.collisions);
  probeStat.set(counter.probes);

  if (lastSearch) {
    message.textContent = lastSearch.found
      ? `Found “${lastSearch.key}” after ${lastSearch.scanned} chain step${lastSearch.scanned === 1 ? '' : 's'}.`
      : `“${lastSearch.key}” is absent; the whole ${lastSearch.scanned}-entry chain was scanned.`;
    message.className = `text-sm ${lastSearch.found ? 'text-success' : 'text-warning'}`;
  }
}

/* ------------------------------------------------------------------ inputs */

const keyInput = h('input', {
  class: 'input',
  type: 'text',
  value: 'k01',
  'aria-label': 'Key',
});

const valueInput = h('input', {
  class: 'input',
  type: 'number',
  value: '1',
  'aria-label': 'Value',
});

const keyField = h(
  'label',
  { class: 'flex min-w-28 flex-1 flex-col gap-1.5' },
  h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'Key' }),
  keyInput,
);

const valueField = h(
  'label',
  { class: 'flex w-24 flex-col gap-1.5' },
  h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'Value' }),
  valueInput,
);

function setKey(key: string, value: number): void {
  map.set(key, value);
  lastSearch = null;
  render();
}

const hashControl = segmented(
  [
    { value: 'fnv', label: 'FNV-1a' },
    { value: 'first', label: 'first char' },
    { value: 'constant', label: 'constant' },
  ],
  hashMode,
  (value) => {
    hashMode = value;
    const entries = map.entries();
    counter.reset();
    map = createHashMap<string, number>(hashOptions[hashMode], undefined, 8, counter);
    for (const [key, entryValue] of entries) map.set(key, entryValue);
    lastSearch = null;
    render();
  },
);

const controls = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h(
    'div',
    { class: 'flex flex-wrap items-end gap-2' },
    keyField,
    valueField,
    button('Set', () => setKey(keyInput.value.trim() || nextKey(), Number(valueInput.value) || 0), { variant: 'primary' }),
    button('Find', () => {
      const key = keyInput.value.trim();
      if (!key) return;
      const scan = chainScan(key);
      lastSearch = { key, found: scan.found, scanned: scan.scanned };
      map.has(key);
      render();
    }),
    button('Delete', () => {
      const key = keyInput.value.trim();
      if (!key) return;
      const found = map.delete(key);
      lastSearch = { key, found, scanned: 1 };
      render();
    }),
    button('Random 12', () => {
      for (let index = 0; index < 12; index++) map.set(nextKey(), rng.int(90) + 10);
      lastSearch = null;
      render();
    }),
    button('Clear', () => {
      map.clear();
      counter.reset();
      lastSearch = null;
      render();
    }),
  ),
  h(
    'div',
    { class: 'flex flex-wrap items-center gap-3' },
    h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'Hash function' }),
    hashControl.root,
    h('p', {
      class: 'max-w-md text-xs leading-relaxed text-ink-subtle',
      text: '“constant” sends every key to one bucket. The table still works; the counter shows the cost.',
    }),
  ),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-4' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-6' }, sizeStat.root, capacityStat.root, loadStat.root, collisionStat.root, probeStat.root, compareStat.root),
  message,
  h(
    'section',
    { class: 'flex flex-col gap-2' },
    bucketHeading,
    bucketGrid,
  ),
  h('div', { class: 'h-px bg-border' }),
  probeHost,
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Click Random 12 and watch capacity double at 75% load. Every old key is rehashed exactly once.' }),
    h('li', { text: 'Switch to “first char”: keys starting with k cluster into one bucket.' }),
    h('li', { text: 'Switch to “constant”: every lookup becomes a linear scan, and the worst case stops being theoretical.' }),
    h('li', { text: 'The open-addressing strip resizes at 50% load; its probe walk is shorter than a long chain only if the hash spreads.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch05-hashing'),
  summary: 'Insert, collide, and probe. The counters show when O(1) is earned and when it is only assumed.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

for (let index = 0; index < 8; index++) map.set(nextKey(), rng.int(90) + 10);
keyInput.value = 'k01';
render();
