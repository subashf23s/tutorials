import lesson from 'virtual:lesson/ch03-strings-and-encoding';
import { decodeUtf8, encodeUtf8 } from '../src/algorithms/encoding';
import { chapterFromId, mountChapter } from '../src/site/shell';
import { button, h, range, stat } from '../src/site/ui';
import { Rope } from '../src/structures/rope';
import { StringBuilder, concatCost } from '../src/structures/string-builder';

const DEFAULT_TEXT = 'a🌍é日';

const textInput = h('input', {
  class: 'input',
  type: 'text',
  value: DEFAULT_TEXT,
  'aria-label': 'Text to encode',
});

const charHost = h('div', { class: 'flex flex-wrap gap-2' });
const utf16Host = h('div', { class: 'flex flex-wrap gap-1' });
const byteHost = h('div', { class: 'flex flex-wrap gap-1' });

const unitStat = stat('UTF-16 units', 0);
const pointStat = stat('Code points', 0);
const byteStat = stat('UTF-8 bytes', 0);
const roundTripStat = stat('Round trip', '—');

function visible(character: string): string {
  if (character === ' ') return '␠';
  if (character === '\n') return '⏎';
  if (character === '\t') return '⇥';
  return character;
}

function hex(value: number, width = 4): string {
  return `U+${value.toString(16).toUpperCase().padStart(width, '0')}`;
}

function byteHex(value: number): string {
  return value.toString(16).toUpperCase().padStart(2, '0');
}

function renderText(): void {
  const text = textInput.value;
  const characters = Array.from(text);
  let totalBytes: Uint8Array;

  try {
    totalBytes = encodeUtf8(text);
  } catch {
    charHost.replaceChildren(
      h('p', { class: 'text-sm text-danger', text: 'This text contains a lone UTF-16 surrogate, which is not valid Unicode.' }),
    );
    utf16Host.replaceChildren();
    byteHost.replaceChildren();
    unitStat.set(text.length);
    pointStat.set(0);
    byteStat.set(0);
    roundTripStat.set('invalid');
    updateRope();
    updateConcat();
    return;
  }

  charHost.replaceChildren(
    ...characters.map((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      const bytes = encodeUtf8(character);
      return h(
        'div',
        { class: 'card flex min-w-24 flex-col items-center gap-1 px-3 py-2' },
        h('span', { class: 'text-2xl leading-none', text: visible(character) }),
        h('span', { class: 'mono text-[0.65rem] text-ink-subtle', text: hex(codePoint, codePoint > 0xffff ? 5 : 4) }),
        h(
          'div',
          { class: 'flex flex-wrap justify-center gap-1' },
          ...Array.from(bytes, (byte, index) =>
            h('span', {
              class: `mono rounded px-1 py-0.5 text-[0.62rem] font-bold ${
                index === 0 ? 'bg-brand-soft text-brand-strong' : 'bg-surface-muted text-ink-muted'
              }`,
              title: index === 0 ? 'lead byte' : 'continuation byte',
              text: byteHex(byte),
            }),
          ),
        ),
        h('span', { class: 'text-[0.62rem] text-ink-subtle', text: `${bytes.length} byte${bytes.length === 1 ? '' : 's'}` }),
      );
    }),
  );

  const units = Array.from({ length: text.length }, (_value, index) => text.charCodeAt(index));
  utf16Host.replaceChildren(
    ...units.map((unit) =>
      h('span', {
        class: 'mono rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[0.68rem] text-ink-muted',
        text: unit.toString(16).toUpperCase().padStart(4, '0'),
      }),
    ),
  );

  byteHost.replaceChildren(
    ...Array.from(totalBytes, (byte, index) =>
      h('span', {
        class: `mono rounded px-1.5 py-0.5 text-[0.68rem] ${
          (byte & 0xc0) === 0x80 ? 'bg-surface-muted text-ink-muted' : 'bg-brand-soft text-brand-strong'
        }`,
        title: `byte ${index}`,
        text: byteHex(byte),
      }),
    ),
  );

  unitStat.set(units.length);
  pointStat.set(characters.length);
  byteStat.set(totalBytes.length);

  try {
    const roundTrip = decodeUtf8(totalBytes);
    roundTripStat.set(roundTrip === text ? 'exact' : 'MISMATCH');
  } catch {
    roundTripStat.set('error');
  }

  updateRope();
  updateConcat();
}

/* ------------------------------------------------------------------- rope */

const chunkControl = range({
  label: 'Rope chunk size',
  min: 1,
  max: 8,
  value: 3,
  onInput: () => updateRope(),
});

const splitControl = range({
  label: 'Split index',
  min: 0,
  max: Math.max(1, DEFAULT_TEXT.length),
  value: 2,
  onInput: () => updateRope(),
});

const ropeHost = h('div', { class: 'flex flex-col gap-2' });

function updateRope(): void {
  const text = textInput.value;
  const chunkSize = Number(chunkControl.input.value);
  const splitIndex = Math.min(Number(splitControl.input.value), text.length);
  const rope = Rope.fromString(text, chunkSize);
  const [left, right] = rope.split(splitIndex);

  const chunks = ropeHost.querySelectorAll('[data-chunk]');
  for (const chunk of chunks) chunk.remove();

  const leaves: HTMLElement[] = [];
  for (let offset = 0; offset < text.length; offset += chunkSize) {
    const piece = text.slice(offset, offset + chunkSize);
    leaves.push(
      h(
        'div',
        { class: 'card flex min-w-20 flex-col gap-1 px-2 py-1.5', 'data-chunk': 'true' },
        h('span', { class: 'mono truncate text-sm font-bold', text: JSON.stringify(piece) }),
        h('span', { class: 'mono text-[0.62rem] text-ink-subtle', text: `weight ${piece.length}` }),
      ),
    );
  }

  ropeHost.replaceChildren(
    h(
      'div',
      { class: 'flex flex-wrap gap-2' },
      ...(leaves.length > 0
        ? leaves
        : [h('span', { class: 'text-sm text-ink-subtle', text: 'empty rope' })]),
    ),
    h(
      'div',
      { class: 'grid gap-2 sm:grid-cols-2' },
      h(
        'div',
        { class: 'rounded-lg border border-border bg-surface-muted p-2' },
        h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: `left · ${left.length}` }),
        h('p', { class: 'mono break-all text-sm', text: JSON.stringify(left.toString()) }),
      ),
      h(
        'div',
        { class: 'rounded-lg border border-border bg-surface-muted p-2' },
        h('p', { class: 'text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: `right · ${right.length}` }),
        h('p', { class: 'mono break-all text-sm', text: JSON.stringify(right.toString()) }),
      ),
    ),
    h('p', {
      class: 'text-xs leading-relaxed text-ink-subtle',
      text: 'Split walks one root-to-leaf path and rebuilds it. The chunk strings are shared, not copied.',
    }),
  );
}

/* ----------------------------------------------------------------- concat */

const concatHost = h('div', { class: 'flex flex-col gap-1.5' });
const CONCAT_SIZES = [8, 16, 32, 64, 128];

function updateConcat(): void {
  const rows = CONCAT_SIZES.map((size) => {
    const parts = Array.from({ length: size }, () => 'ab');
    const naive = concatCost(parts);
    const builder = new StringBuilder();
    for (const part of parts) builder.append(part);
    builder.toString();

    return { size, naive: naive.copied, builder: builder.length, ratio: naive.copied / Math.max(1, builder.length) };
  });

  const max = Math.max(...rows.map((row) => row.naive), 1);

  concatHost.replaceChildren(
    h(
      'div',
      { class: 'grid grid-cols-[3rem_1fr_1fr_4rem] items-center gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle' },
      h('span', { text: 'parts' }),
      h('span', { text: 'naive += copies' }),
      h('span', { text: 'builder copies' }),
      h('span', { class: 'text-right', text: 'ratio' }),
    ),
    ...rows.flatMap((row) => [
      h('span', { class: 'mono text-xs', text: String(row.size) }),
      h(
        'div',
        { class: 'h-4 overflow-hidden rounded bg-surface-muted' },
        h('div', { class: 'h-full rounded bg-warning', style: { width: `${(row.naive / max) * 100}%` } }),
      ),
      h(
        'div',
        { class: 'h-4 overflow-hidden rounded bg-surface-muted' },
        h('div', { class: 'h-full rounded bg-accent', style: { width: `${(row.builder / max) * 100}%` } }),
      ),
      h('span', { class: 'mono text-right text-xs text-ink-muted', text: `${row.ratio.toFixed(1)}×` }),
    ]),
  );
}

textInput.addEventListener('input', () => {
  splitControl.input.max = String(Math.max(1, textInput.value.length));
  splitControl.set(Math.min(Number(splitControl.input.value), textInput.value.length));
  renderText();
});

const controls = h(
  'div',
  { class: 'flex flex-wrap items-end gap-3' },
  h(
    'label',
    { class: 'flex min-w-52 flex-1 flex-col gap-1.5' },
    h('span', { class: 'text-xs font-semibold text-ink-muted', text: 'Text' }),
    textInput,
  ),
  chunkControl.root,
  splitControl.root,
  button('Reset', () => {
    textInput.value = DEFAULT_TEXT;
    splitControl.set(2);
    renderText();
  }),
);

const stage = h(
  'div',
  { class: 'flex flex-col gap-4' },
  h('div', { class: 'grid grid-cols-2 gap-2 sm:grid-cols-4' }, unitStat.root, pointStat.root, byteStat.root, roundTripStat.root),
  h(
    'section',
    { class: 'flex flex-col gap-2' },
    h('p', { class: 'text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle', text: 'Code points and bytes' }),
    charHost,
    h('p', { class: 'mt-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'UTF-16 code units' }),
    utf16Host,
    h('p', { class: 'mt-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-subtle', text: 'UTF-8 bytes' }),
    byteHost,
  ),
  h('div', { class: 'h-px bg-border' }),
  h(
    'section',
    { class: 'flex flex-col gap-2' },
    h('p', { class: 'text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle', text: 'Rope: concatenate and split without copying' }),
    ropeHost,
  ),
  h('div', { class: 'h-px bg-border' }),
  h(
    'section',
    { class: 'flex flex-col gap-2' },
    h(
      'div',
      { class: 'flex flex-wrap items-baseline justify-between gap-2' },
      h('p', { class: 'text-xs font-bold uppercase tracking-[0.1em] text-ink-subtle', text: 'String building cost' }),
      h('p', { class: 'text-xs text-ink-muted', text: 'Each part is "ab"; the builder copies once at toString().' }),
    ),
    concatHost,
  ),
);

const notes = h(
  'div',
  { class: 'flex flex-col gap-3' },
  h('h2', { class: 'text-sm font-bold', text: 'What to notice' }),
  h(
    'ul',
    { class: 'list-disc space-y-1 pl-5 text-sm text-ink-muted' },
    h('li', { text: 'Switch the text to an emoji: the character count and UTF-16 unit count diverge.' }),
    h('li', { text: 'Lead bytes are highlighted; every continuation starts with 10 in binary.' }),
    h('li', { text: 'Move the split slider: the left and right lengths always sum to the rope length.' }),
    h('li', { text: 'The naive concat copies grow quadratically; the builder stays linear in the output.' }),
  ),
);

mountChapter({
  chapter: chapterFromId('ch03-strings-and-encoding'),
  summary: 'Inspect code points, code units, and bytes, then compare builders and ropes for the same text.',
  lessonHtml: lesson,
  stage,
  controls,
  notes,
});

renderText();
