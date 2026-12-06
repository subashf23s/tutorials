import './src/site/styles.css';
import { chapters, liveChapters, partTitles, totalChapters, totalParts, type Chapter, type Family } from './src/course';
import { h } from './src/site/ui';
import { countComplete, isComplete, setComplete } from './src/site/progress';
import { applyTheme, nextTheme, setTheme, themeLabel } from './src/site/theme';

type Filter = 'all' | Family;

const state: { query: string; filter: Filter } = { query: '', filter: 'all' };

const familyLabels: Record<Filter, string> = {
  all: 'All',
  spine: 'Spine 1–24',
  ranges: 'Ranges & strings',
  specialist: 'Specialist',
  systems: 'Systems',
};

function matches(chapter: Chapter): boolean {
  if (state.filter !== 'all' && chapter.family !== state.filter) return false;
  const query = state.query.trim().toLowerCase();
  if (!query) return true;
  return `${chapter.number} ${chapter.title} ${chapter.summary} ${chapter.partTitle}`.toLowerCase().includes(query);
}

function chapterCard(chapter: Chapter): HTMLElement {
  const live = chapter.status === 'live';
  const checkbox = h('input', {
    type: 'checkbox',
    class: 'h-4 w-4 accent-brand',
    checked: isComplete(chapter.id),
    disabled: !live,
    'aria-label': `Mark ${chapter.title} complete`,
    on: {
      change: () => {
        setComplete(chapter.id, checkbox.checked);
        refreshStats();
      },
    },
  });

  const title = live
    ? h('a', { href: `./${chapter.id}/index.html`, class: 'text-ink no-underline hover:text-brand', text: chapter.title })
    : h('span', { class: 'text-ink', text: chapter.title });

  return h(
    'article',
    {
      class: `card flex h-full flex-col gap-3 p-4 ${live ? '' : 'opacity-70'}`,
      'data-chapter': chapter.id,
    },
    h(
      'div',
      { class: 'flex items-start justify-between gap-3' },
      h('span', { class: 'mono text-xs font-bold text-ink-subtle', text: chapter.number }),
      h(
        'span',
        { class: 'flex flex-wrap items-center justify-end gap-1.5' },
        h('span', { class: `chip ${chapter.track === 'spine' ? 'chip-brand' : ''}`, text: chapter.track }),
        live
          ? h('span', { class: 'chip chip-success', text: 'live' })
          : h('span', { class: 'chip', text: 'planned' }),
      ),
    ),
    h('h3', { class: 'text-base font-bold leading-snug' }, title),
    h('p', { class: 'flex-1 text-sm leading-relaxed text-ink-muted', text: chapter.summary }),
    h(
      'div',
      { class: 'flex items-center justify-between gap-3 border-t border-border pt-3' },
      h('label', { class: `flex items-center gap-2 text-xs text-ink-muted ${live ? 'cursor-pointer' : 'cursor-not-allowed'}` }, checkbox, h('span', { text: live ? 'Complete' : 'Not built yet' })),
      live
        ? h('a', { href: `./${chapter.id}/index.html`, class: 'text-xs font-bold text-brand no-underline', text: 'Open →' })
        : h('span', { class: 'text-xs text-ink-subtle', text: 'queued' }),
    ),
  );
}

function sectionFor(part: number): HTMLElement | null {
  const visible = chapters.filter((chapter) => chapter.part === part && matches(chapter));
  if (visible.length === 0) return null;
  return h(
    'section',
    { class: 'flex flex-col gap-3' },
    h(
      'div',
      { class: 'flex flex-wrap items-baseline justify-between gap-2' },
      h('h2', { class: 'text-lg font-bold tracking-tight', text: `Part ${part} · ${partTitles[part]}` }),
      h('span', { class: 'mono text-xs text-ink-subtle', text: `${visible.length} chapter${visible.length === 1 ? '' : 's'}` }),
    ),
    h('div', { class: 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3' }, ...visible.map(chapterCard)),
  );
}

function statBlock(label: string, value: string, id?: string): HTMLElement {
  return h(
    'div',
    { class: 'rounded-card border border-border bg-surface-raised px-4 py-3' },
    h('div', { class: 'text-[0.68rem] font-bold uppercase tracking-[0.08em] text-ink-subtle', text: label }),
    h('div', { id, class: 'mono mt-0.5 text-xl font-bold', text: value }),
  );
}

function refreshStats(): void {
  const done = liveChapters.filter((chapter) => isComplete(chapter.id)).length;
  const completeEl = document.getElementById('stat-complete');
  const bar = document.getElementById('progress-bar');
  if (completeEl) completeEl.textContent = `${done}/${liveChapters.length}`;
  if (bar) bar.style.width = `${liveChapters.length ? (done / liveChapters.length) * 100 : 0}%`;
}

export function mountMap(): void {
  applyTheme();

  const themeButton = h('button', {
    class: 'btn btn-ghost',
    type: 'button',
    text: themeLabel(),
    'aria-label': 'Change colour theme',
    on: {
      click: () => {
        const theme = nextTheme();
        setTheme(theme);
        themeButton.textContent = themeLabel(theme);
      },
    },
  });

  const search = h('input', {
    class: 'input max-w-sm',
    type: 'search',
    placeholder: 'Search chapters…',
    'aria-label': 'Search chapters',
    on: {
      input: () => {
        state.query = search.value;
        renderList();
      },
    },
  });

  const filter = h('div', { class: 'seg', role: 'group', 'aria-label': 'Filter chapters' });
  for (const value of ['all', 'spine', 'ranges', 'specialist', 'systems'] as const) {
    const button = h('button', {
      type: 'button',
      text: familyLabels[value],
      'aria-pressed': String(value === state.filter),
      on: {
        click: () => {
          state.filter = value;
          for (const child of filter.children) child.setAttribute('aria-pressed', String(child === button));
          renderList();
        },
      },
    });
    filter.appendChild(button);
  }

  const list = h('div', { id: 'chapter-list', class: 'flex flex-col gap-8' });

  function renderList(): void {
    const parts = Object.keys(partTitles).map(Number);
    const sections = parts.map(sectionFor).filter((section): section is HTMLElement => section !== null);
    const nodes: HTMLElement[] = sections.length
      ? sections
      : [h('div', { class: 'card p-8 text-center text-sm text-ink-muted', text: 'No chapters match that filter.' })];
    list.replaceChildren(...nodes);
  }

  const done = liveChapters.filter((chapter) => isComplete(chapter.id)).length;

  const app = h(
    'div',
    { class: 'min-h-screen' },
    h(
      'header',
      { class: 'border-b border-border bg-surface/90 backdrop-blur' },
      h(
        'div',
        { class: 'mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:px-6' },
        h('a', { href: './index.html', class: 'font-bold tracking-tight text-ink no-underline', text: 'DSA Lab' }),
        h('span', { class: 'chip chip-brand', text: '42 chapters' }),
        h('span', { class: 'chip', text: 'TypeScript + Vite' }),
        h('div', { class: 'ml-auto' }, themeButton),
      ),
    ),
    h(
      'main',
      { class: 'mx-auto w-full max-w-6xl px-4 py-8 sm:px-6' },
      h(
        'section',
        { class: 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end' },
        h(
          'div',
          {},
          h('p', { class: 'text-xs font-bold uppercase tracking-[0.14em] text-brand', text: 'Data structures & algorithms' }),
          h('h1', { class: 'mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl', text: 'Cost models, invariants, and implementations you would actually ship.' }),
          h('p', { class: 'mt-4 max-w-2xl text-base leading-relaxed text-ink-muted', text: 'A 42-chapter lab for strong developers. Every chapter pairs a lesson with a step-through visualizer, a from-scratch TypeScript implementation, and auto-graded exercises that count operations instead of trusting a stopwatch.' }),
          h(
            'div',
            { class: 'mt-5 flex flex-wrap gap-2' },
            h('a', { href: './ch01-complexity-and-cost-models/index.html', class: 'btn btn-primary no-underline', text: 'Start with 01 →' }),
            h('a', { href: '#chapter-list', class: 'btn no-underline', text: 'Browse all 42' }),
          ),
        ),
        h(
          'div',
          { class: 'card p-4' },
          h('div', { class: 'flex items-baseline justify-between gap-3' },
            h('span', { class: 'text-sm font-bold', text: 'Your progress' }),
            h('span', { id: 'stat-complete', class: 'mono text-sm font-bold text-brand', text: `${done}/${liveChapters.length}` }),
          ),
          h('div', { class: 'mt-3 h-2 overflow-hidden rounded-full bg-surface-muted' },
            h('div', { id: 'progress-bar', class: 'h-full rounded-full bg-brand transition-[width]', style: { width: `${liveChapters.length ? (done / liveChapters.length) * 100 : 0}%` } }),
          ),
          h('p', { class: 'mt-2 text-xs leading-relaxed text-ink-subtle', text: 'Completion is stored locally. Chapters 01–06 are live; the rest are queued in the plan.' }),
          h(
            'div',
            { class: 'mt-4 grid grid-cols-3 gap-2' },
            statBlock('Chapters', String(totalChapters)),
            statBlock('Parts', String(totalParts)),
            statBlock('Live', String(liveChapters.length)),
          ),
        ),
      ),
      h(
        'section',
        { class: 'mt-8 flex flex-wrap items-end justify-between gap-3' },
        h('div', { class: 'flex flex-col gap-1.5' },
          h('h2', { class: 'text-lg font-bold', text: 'The curriculum' }),
          h('p', { class: 'text-sm text-ink-muted', text: 'Chapters 1–24 are the spine. 25–42 are electives: ranges and strings, specialist topics, then systems and the capstone.' }),
        ),
        filter,
      ),
      h('div', { class: 'mt-4' }, search),
      h('div', { class: 'mt-6' }, list),
      h(
        'section',
        { class: 'mt-10 grid gap-3 md:grid-cols-3' },
        h('div', { class: 'card p-4' }, h('h3', { class: 'font-bold', text: 'How a chapter works' }), h('p', { class: 'mt-1 text-sm text-ink-muted', text: 'Read the lesson. Step the visualizer. Do the exercise against failing tests. Then read the rubric.' })),
        h('div', { class: 'card p-4' }, h('h3', { class: 'font-bold', text: 'What is graded' }), h('p', { class: 'mt-1 text-sm text-ink-muted', text: 'Correctness, invariants, and operation counts. No wall-clock tests, no lucky passes on a fast laptop.' })),
        h('div', { class: 'card p-4' }, h('h3', { class: 'font-bold', text: 'Run it locally' }), h('p', { class: 'mt-1 font-mono text-sm text-ink-muted', text: 'npm install && npm run dev' })),
      ),
    ),
    h(
      'footer',
      { class: 'mt-10 border-t border-border' },
      h('div', { class: 'mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-ink-subtle sm:px-6' },
        h('span', { text: 'DSA Lab · 42 chapters · built to be stepped through' }),
        h('span', { class: 'font-mono text-xs', text: 'port 3002' }),
      ),
    ),
  );

  const host = document.getElementById('app');
  if (!host) throw new Error('Course map is missing #app');
  host.replaceWith(app);
  renderList();
}

mountMap();
