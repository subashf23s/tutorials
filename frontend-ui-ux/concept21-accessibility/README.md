# 21 · Accessibility

> Accessibility is not a feature for a minority. It's the quality bar for
> everyone using the interface under constraints.

## Why this matters

Every user is temporarily or permanently disabled by something: a broken wrist, a
bright screen, a noisy train, a migraine, a browser zoomed to 200%, a slow
connection. Accessibility is how the interface survives that.

It is also the one part of UX with a **legal floor** (WCAG 2.2 AA, the European
Accessibility Act, the ADA in practice) and a **hard failure mode**: if the
keyboard can't reach it, the feature does not exist for that user.

Most accessibility bugs are not exotic. They are the same five mistakes:
unlabeled controls, invisible focus, color-only meaning, wrong semantics, and
tiny targets. This chapter fixes those in code.

## The principle

**Use the platform first. Make every action keyboard-reachable and every state
perceivable. Treat AA contrast and visible focus as the floor, not the goal.**

### POUR, in practice

| Principle | Means | Test |
| --- | --- | --- |
| **Perceivable** | Content works without one sense | Can it be read aloud? Is contrast enough? |
| **Operable** | Every action works by keyboard | Tab, Enter, Space, Escape, arrows |
| **Understandable** | Labels, errors, and behavior are predictable | Does the error say what to fix? |
| **Robust** | Works with assistive tech and future browsers | Valid semantics, no ARIA hacks |

### Semantics before ARIA

The first rule of ARIA: **don't use ARIA if a native element does the job.**

| Need | Use | Not |
| --- | --- | --- |
| Do something on this page | `<button type="button">` | `<div onclick>` |
| Go to a URL | `<a href="…">` | `<button onclick="location=…">` |
| Text input | `<label for>` + `<input id>` | Placeholder as label |
| Group of choices | `<fieldset>` + `<legend>` | A `<div>` with a heading |
| Page region | `<nav>`, `<main>`, `<aside>` | `<div class="nav">` |
| Data table | `<table>` + `<th scope>` + `<caption>` | Grid of divs |

A `<div>` is not a button. It has no role, no tab stop, no Space/Enter handling,
and no name for a screen reader. You can add all five with `role`, `tabindex`,
`keydown`, and `aria-label` — or you can use `<button>` and write less code.

### Keyboard parity

Every pointer action needs a keyboard equivalent:

- **Tab** moves focus in DOM order. Don't use positive `tabindex`.
- **Enter/Space** activates buttons.
- **Escape** closes dialogs, menus, and popovers.
- **Arrow keys** move within composite widgets (tabs, menus, radio groups).
- **Focus is visible** on every surface: 2px ring, 2px offset, ≥3:1 contrast.
- **No keyboard traps** except a modal dialog, which traps intentionally and
  restores focus on close.
- **Skip link** first in the DOM, visible on focus, jumps past repeated nav.

### Names, roles, states

A control needs an **accessible name**, a **role**, and its **state** exposed:

```html
<button aria-label="Close dialog">×</button>
<button aria-pressed="true">Auto-send</button>
<a href="/invoices" aria-current="page">Invoices</a>
<button aria-expanded="false" aria-controls="menu">Filters</button>
<div role="status" aria-live="polite">Saved</div>
```

- `aria-label` replaces the visible text for assistive tech. If a visible label
  exists, don't override it with a different `aria-label` — use
  `aria-labelledby` or keep them identical.
- `aria-describedby` adds help/error text without changing the name.
- `aria-invalid="true"` plus a linked error message is the form pattern.
- `role="alert"` interrupts; use it for errors, not for routine saves.

### Contrast and targets

| Element | Minimum | Notes |
| --- | --- | --- |
| Body text | **4.5:1** | 3:1 only for ≥24px or ≥19px bold |
| UI components | **3:1** | Borders, icons, focus rings, toggle tracks |
| Disabled text | exempt | Still aim for readable |
| Target size | **24×24px** (AA), 44×44px practical | Icon buttons need padding |

Color is never the only signal. Status = icon + label + color. Errors = text +
border + icon + `aria-invalid`. Links in body text = underline, not just color.

### Forms

- Visible `<label>` linked by `for`/`id`; placeholder is an example, not a label.
- Errors on blur/submit, never on every keystroke.
- Error text names the field, the problem, and the fix; link it with
  `aria-describedby`; announce the summary with `role="alert"`.
- `autocomplete` and correct `type`/`inputmode` reduce typing.
- Never block paste.

### Images, icons, motion

- **Informative image:** describe the information, not the pixels.
- **Decorative image/icon:** `alt=""` or `aria-hidden="true"`.
- **Icon-only button:** `aria-label` on the button, icon hidden.
- **Motion:** honor `prefers-reduced-motion` (chapter 17).
- **Autoplay:** no audio/video without a pause control.
- **Zoom:** 200% must not clip or require horizontal scrolling at 320px CSS
  width (reflow).

### Test like a user

1. **Keyboard only** — unplug the mouse. Complete the main task.
2. **Screen reader** — VoiceOver (macOS), NVDA (Windows), Orca (Linux). Listen to
   names, roles, states, and errors.
3. **Zoom 200%** and 320px width. Check reflow.
4. **Forced colors / high contrast** mode.
5. **Reduced motion** on.
6. **Automated scan** (axe, Lighthouse) — catches maybe 30–40%. It's a smoke
   test, not a pass.

## Tailwind in practice

A visible, consistent focus ring:

```html
<button class="rounded-control bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand
               focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
  Save
</button>
```

A skip link that appears on focus:

```html
<a href="#content"
   class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
          focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:shadow-pop">
  Skip to content
</a>
```

An icon-only button with a real name and a real target:

```html
<button type="button" aria-label="Close"
        class="grid size-11 place-items-center rounded-control text-ink-muted hover:bg-surface-muted
               focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
  <svg aria-hidden="true" class="size-5" …>…</svg>
</button>
```

A table with semantics:

```html
<table class="w-full text-sm">
  <caption class="sr-only">Invoices, December 2026</caption>
  <thead>
    <tr><th scope="col" class="text-left">Client</th><th scope="col" class="text-right">Amount</th></tr>
  </thead>
  <tbody>…</tbody>
</table>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Buttons | Clickable `<div>`s | `<button>` / `<a href>` |
| Labels | Placeholder only | Visible `<label for>` + helper |
| Focus | `outline-none` | 2px ring, 2px offset, 3:1 |
| Icon buttons | Unlabeled, 18px | `aria-label`, 44px |
| Status | Red/green dot | Icon + text + color |
| Table | No headers/caption | `<caption>`, `<th scope>` |
| Errors | Color-only border | Text + `aria-invalid` + alert |
| Landmarks | Div soup | `nav`, `main`, headings in order |
| Announcements | Silent updates | `role="status"` / `aria-live` |
| Targets | 20–28px | ≥44px for touch |

**The cost of refined:** more markup and more testing — a full keyboard and
screen-reader pass per feature. There is no cheaper way to know it works; the
alternative is shipping a product some people cannot use.

## Common mistakes

1. **Div buttons.** No role, no keyboard, no name.
2. **`outline: none`.** The single most common accessibility bug.
3. **Placeholder as label.** Disappears on focus; often unlabeled for AT.
4. **Color-only status or errors.** Invisible to color-blind users and AT.
5. **Icon-only buttons without `aria-label`.**
6. **Positive `tabindex`.** Breaks the natural order.
7. **ARIA overuse.** `role="button"` on a real button; `aria-label` hiding visible
   text.
8. **Skipped heading levels.** Breaks navigation by heading.
9. **Tiny targets.** 24px is the floor; 44px is the working target.
10. **No live region.** Async success/errors are silent.
11. **Keyboard traps.** Except dialogs.
12. **Testing only with axe.** It doesn't use the product.

## Exercise — 60 min

1. Audit the naive panel. Toggle “Highlight issues” and fix them one by one in a
   copy.
2. Complete the whole panel with the keyboard only: reach every control, see every
   focus ring, trigger every action.
3. Run a screen reader pass. Every control should announce a name, role, and
   state; every error should be announced.
4. Replace the div table with a real `<table>` with a caption and `scope`.
5. Check contrast for all text and UI borders. Fix anything under 4.5:1 (text) or
   3:1 (components).
6. Zoom to 200% at 1280px and check there's no horizontal scrolling at 320px.

## Self-check rubric

- [ ] Every interactive element is a native `<button>` or `<a href>`.
- [ ] Every control has a name and every state is exposed.
- [ ] Focus is visible on every background; no `outline-none` without a ring.
- [ ] Text passes 4.5:1; components and focus pass 3:1.
- [ ] Status and errors are conveyed by more than color.
- [ ] Tables have captions and scoped headers.
- [ ] Async changes are announced with a live region.
- [ ] The main task is completable with the keyboard alone.
- [ ] Targets are ≥24px (≥44px preferred).
- [ ] Zoom 200% and 320px reflow without clipping.

## Go deeper

- WCAG 2.2 Quick Reference (W3C) — the actual success criteria.
- ARIA Authoring Practices Guide — patterns for every composite widget.
- *Inclusive Components* — Heydon Pickering. Patterns with the markup included.
- WebAIM — contrast checker and the “Introduction to Screen Readers” guide.
- The A11y Project — checklist, myths, and testing scripts.
