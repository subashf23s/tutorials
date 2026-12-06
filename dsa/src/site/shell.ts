import './styles.css';
import 'katex/dist/katex.min.css';
import { chapterById, neighbours, type Chapter } from '../course';
import { h } from './ui';
import { isComplete, setComplete } from './progress';
import { applyTheme, nextTheme, setTheme, themeLabel } from './theme';

export interface ChapterPageOptions {
  chapter: Chapter;
  summary: string;
  lessonHtml: string;
  stage: HTMLElement;
  controls?: HTMLElement;
  inspector?: HTMLElement;
  notes?: HTMLElement;
}

function header(chapter: Chapter, themeButton: HTMLButtonElement): HTMLElement {
  return h(
    'header',
    { class: 'sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur' },
    h(
      'div',
      { class: 'mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:px-6' },
      h('a', { href: '../index.html', class: 'font-bold tracking-tight text-ink no-underline', text: 'DSA Lab' }),
      h('span', { class: 'text-ink-subtle', text: '/' }),
      h('span', { class: 'mono text-xs text-ink-muted', text: chapter.number }),
      h('span', { class: 'hidden truncate text-sm font-semibold sm:block', text: chapter.title }),
      h('span', { class: `chip ${chapter.track === 'spine' ? 'chip-brand' : ''}`, text: chapter.track }),
      h(
        'div',
        { class: 'ml-auto flex items-center gap-1.5' },
        h('a', { href: '#lesson', class: 'btn btn-ghost', text: 'Lesson ↓' }),
        themeButton,
      ),
    ),
  );
}

function hero(chapter: Chapter): HTMLElement {
  const checkbox = h('input', {
    type: 'checkbox',
    class: 'h-4 w-4 accent-brand',
    checked: isComplete(chapter.id),
    on: {
      change: () => {
        setComplete(chapter.id, checkbox.checked);
        const label = document.getElementById('complete-label');
        if (label) label.textContent = checkbox.checked ? 'Complete' : 'Mark complete';
      },
    },
  });
  const completeLabel = h('span', {
    id: 'complete-label',
    class: 'text-sm text-ink-muted',
    text: isComplete(chapter.id) ? 'Complete' : 'Mark complete',
  });

  return h(
    'div',
    { class: 'mb-5 flex flex-wrap items-end justify-between gap-4' },
    h(
      'div',
      { class: 'min-w-0' },
      h('p', { class: 'text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle', text: `Part ${chapter.part} · ${chapter.partTitle}` }),
      h('h1', { class: 'mt-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl', text: chapter.title }),
      h('p', { class: 'mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted', text: chapter.summary }),
    ),
    h('label', { class: 'flex cursor-pointer items-center gap-2 rounded-control border border-border bg-surface-raised px-3 py-2' }, checkbox, completeLabel),
  );
}

function footer(chapter: Chapter): HTMLElement {
  const { previous, next } = neighbours(chapter.id);
  const link = (target: Chapter | undefined, direction: 'previous' | 'next'): HTMLElement => {
    if (!target) {
      return h('span', { class: 'btn btn-ghost opacity-40', text: direction === 'previous' ? '← Start' : 'End →' });
    }
    return h(
      'a',
      {
        class: 'btn',
        href: `../${target.id}/index.html`,
        title: `${direction === 'previous' ? 'Previous' : 'Next'}: ${target.title}`,
      },
      h('span', { class: 'mono text-xs text-ink-subtle', text: target.number }),
      target.title,
      direction === 'previous' ? '←' : '→',
    );
  };
  return h(
    'footer',
    { class: 'mt-10 border-t border-border' },
    h(
      'div',
      { class: 'mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6' },
      link(previous, 'previous'),
      h('a', { href: '../index.html', class: 'text-sm font-semibold text-ink-muted no-underline hover:text-ink', text: 'Course map' }),
      link(next, 'next'),
    ),
  );
}

export function mountChapter(options: ChapterPageOptions): void {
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

  const workbench = h(
    'section',
    { class: 'flex flex-col gap-3', 'aria-label': 'Chapter demo' },
    h('div', { class: 'stage p-3 sm:p-4' }, options.stage),
    options.controls ? h('div', { class: 'card p-3 sm:p-4' }, options.controls) : null,
    options.inspector || options.notes
      ? h(
          'div',
          { class: 'grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' },
          options.inspector ? h('div', { class: 'card p-3 sm:p-4' }, options.inspector) : null,
          options.notes ? h('div', { class: 'card p-3 sm:p-4' }, options.notes) : null,
        )
      : null,
  );

  const lesson = h('article', { id: 'lesson', class: 'lesson', html: options.lessonHtml });

  const app = h(
    'div',
    { class: 'flex min-h-screen flex-col' },
    header(options.chapter, themeButton),
    h(
      'main',
      { class: 'mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6' },
      hero(options.chapter),
      workbench,
      h('div', { class: 'mt-10 border-t border-border pt-8' }, lesson),
    ),
    footer(options.chapter),
  );

  const host = document.getElementById('app');
  if (!host) throw new Error('Chapter page is missing #app');
  host.replaceWith(app);
  document.title = `${options.chapter.number} · ${options.chapter.title} — DSA Lab`;
}

export function chapterFromId(id: string): Chapter {
  const chapter = chapterById(id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
}
