type Child = Node | string | number | null | undefined | false | Child[];
type AttrValue = unknown;

export interface Attrs {
  class?: string;
  text?: string;
  html?: string;
  style?: Partial<CSSStyleDeclaration> | Record<string, string>;
  dataset?: Record<string, string>;
  on?: Record<string, EventListener>;
  [name: string]: AttrValue;
}

function append(parent: Node, children: Child[]): void {
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) append(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

function applyAttrs(element: Element, attrs: Attrs): void {
  const isSvg = element.namespaceURI === 'http://www.w3.org/2000/svg';

  for (const [name, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (name === 'class') {
      element.setAttribute('class', String(value));
      continue;
    }
    if (name === 'text') {
      element.textContent = String(value);
      continue;
    }
    if (name === 'html') {
      element.innerHTML = String(value);
      continue;
    }
    if (name === 'on' && typeof value === 'object') {
      for (const [event, handler] of Object.entries(value as Record<string, EventListener>)) {
        element.addEventListener(event, handler);
      }
      continue;
    }
    if (name === 'style' && typeof value === 'object') {
      Object.assign((element as HTMLElement).style, value);
      continue;
    }
    if (name === 'dataset' && typeof value === 'object') {
      Object.assign((element as HTMLElement).dataset, value as Record<string, string>);
      continue;
    }
    // SVG attributes such as x1/cx/r are getter-only properties in the DOM.
    // Only HTML form state is safe (and necessary) to assign as a property.
    if (!isSvg && name in element && typeof value !== 'string') {
      (element as unknown as Record<string, unknown>)[name] = value;
      continue;
    }
    element.setAttribute(name, value === true ? '' : String(value));
  }
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  applyAttrs(element, attrs);
  append(element, children);
  return element;
}

export function s<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): SVGElementTagNameMap[K] {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  applyAttrs(element, attrs);
  append(element, children);
  return element;
}

export interface ButtonOptions {
  variant?: 'primary' | 'ghost';
  title?: string;
  disabled?: boolean;
  class?: string;
}

export function button(label: string, onClick: (event: MouseEvent) => void, options: ButtonOptions = {}): HTMLButtonElement {
  const classes = ['btn', options.variant === 'primary' ? 'btn-primary' : '', options.variant === 'ghost' ? 'btn-ghost' : '', options.class ?? '']
    .filter(Boolean)
    .join(' ');
  return h(
    'button',
    {
      class: classes,
      type: 'button',
      title: options.title,
      disabled: options.disabled,
      on: { click: (event) => onClick(event as MouseEvent) },
    },
    label,
  );
}

export interface RangeOptions {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  format?: (value: number) => string;
  onInput: (value: number) => void;
}

export interface RangeControl {
  root: HTMLElement;
  input: HTMLInputElement;
  output: HTMLElement;
  set: (value: number) => void;
}

export function range(options: RangeOptions): RangeControl {
  const format = options.format ?? ((value: number) => String(value));
  const output = h('output', { class: 'mono text-xs text-ink-muted min-w-12 text-right', text: format(options.value) });
  const input = h('input', {
    type: 'range',
    min: String(options.min),
    max: String(options.max),
    step: String(options.step ?? 1),
    value: String(options.value),
    class: 'w-full accent-brand',
    'aria-label': options.label,
    on: {
      input: () => {
        const value = Number(input.value);
        output.textContent = format(value);
        options.onInput(value);
      },
    },
  });
  const root = h(
    'label',
    { class: 'flex flex-col gap-1.5 min-w-40' },
    h('span', { class: 'flex items-baseline justify-between gap-3' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: options.label }), output),
    input,
  );
  return {
    root,
    input,
    output,
    set: (value: number) => {
      input.value = String(value);
      output.textContent = format(value);
    },
  };
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControl<T extends string> {
  root: HTMLElement;
  set: (value: T) => void;
  value: () => T;
}

export function segmented<T extends string>(
  options: readonly SegmentedOption<T>[],
  initial: T,
  onChange: (value: T) => void,
): SegmentedControl<T> {
  let current = initial;
  const root = h('div', { class: 'seg', role: 'group' });
  const buttons = options.map((option) => {
    const el = h('button', {
      type: 'button',
      text: option.label,
      'aria-pressed': String(option.value === initial),
      on: {
        click: () => {
          current = option.value;
          for (const [index, buttonEl] of buttons.entries()) {
            buttonEl.setAttribute('aria-pressed', String(options[index]!.value === current));
          }
          onChange(current);
        },
      },
    });
    root.appendChild(el);
    return el;
  });
  return {
    root,
    set: (value: T) => {
      current = value;
      for (const [index, buttonEl] of buttons.entries()) {
        buttonEl.setAttribute('aria-pressed', String(options[index]!.value === current));
      }
    },
    value: () => current,
  };
}

export interface StatControl {
  root: HTMLElement;
  set: (value: string | number) => void;
}

export function stat(label: string, value: string | number = '—'): StatControl {
  const dd = h('dd', { text: String(value) });
  const root = h('dl', { class: 'stat' }, h('dt', { text: label }), dd);
  return { root, set: (next) => { dd.textContent = String(next); } };
}

export function selectControl(
  label: string,
  options: readonly { value: string; label: string }[],
  value: string,
  onChange: (value: string) => void,
): HTMLElement {
  const select = h(
    'select',
    {
      class: 'input',
      'aria-label': label,
      on: { change: () => onChange(select.value) },
    },
    ...options.map((option) => h('option', { value: option.value, text: option.label, selected: option.value === value })),
  );
  return h('label', { class: 'flex flex-col gap-1.5 min-w-40' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: label }), select);
}

export function textInput(label: string, value: string, onInput: (value: string) => void): HTMLElement {
  const input = h('input', {
    class: 'input',
    value,
    type: 'text',
    'aria-label': label,
    on: { input: () => onInput(input.value) },
  });
  return h('label', { class: 'flex flex-col gap-1.5' }, h('span', { class: 'text-xs font-semibold text-ink-muted', text: label }), input);
}

export function noteList(items: readonly string[]): HTMLElement {
  return h(
    'ol',
    { class: 'list-decimal pl-5 space-y-1 text-sm text-ink-muted' },
    ...items.map((item) => h('li', { text: item })),
  );
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}
