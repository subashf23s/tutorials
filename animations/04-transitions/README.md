# 04 · Page & view transitions

A transition is continuity between two states. This chapter covers the four
places it matters most: navigation, theme, surfaces (modals/popovers), and
in-place content swaps.

## Why this matters

Without transitions, every state change is a hard cut. The user has to
re-orient: where did the old thing go, where is the new thing, did my click
work? A short, well-scoped transition answers those questions before they are
consciously asked.

The mistake is treating “transition” as “animate everything”. The browser can
now snapshot and morph whole pages — which makes restraint more important, not
less.

## The principle

**Transition the thing that persists, not the whole screen.** If the header is
the same header, give it one `view-transition-name` and let it stay put while
the content cross-fades. If a button becomes a checkmark, keep the button's
box and swap its contents.

- Feedback: 150–250ms.
- Surface entrance: 250–400ms.
- Never block input during a transition.
- Every effect needs a no-support path and a reduced-motion path.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Cross-document transition | Click through to chapter 01. The sticky header morphs instead of jumping. |
| 02 · Theme swap | Day/Night radios change five custom properties; the card colours transition. |
| 03 · Modal | `:target` overlay with a spring-in card and a click-away backdrop. |
| 04 · Popover | `popovertarget` top-layer menu with `@starting-style` and `allow-discrete`. |
| 05 · Tabs | Native radio group + `:has()` selects panels; the panel fades up 6px. |
| 06 · Accordion | `<details>` with a 0fr → 1fr grid row, animated both ways. |
| 07 · Success morph | “Save changes” becomes “Saved” without changing the button size. |

## Anatomy

Cross-document view transitions are global and tiny:

```css
@view-transition { navigation: auto; }

header.sticky {
  view-transition-name: lab-header;
}

::view-transition-old(lab-header),
::view-transition-new(lab-header) {
  animation-duration: 240ms;
}
```

A `:target` modal stays in the DOM and toggles visibility:

```css
.modal {
  visibility: hidden;
  opacity: 0;
  transition: opacity .25s ease, visibility 0s linear .25s;
}
.modal:target {
  visibility: visible;
  opacity: 1;
  transition: opacity .25s ease, visibility 0s linear 0s;
}
.modal-card {
  transform: translateY(1rem) scale(.96);
  transition: transform .4s var(--ease-out-back);
}
.modal:target .modal-card { transform: none; }
```

The popover API handles top layer, Escape, and light-dismiss:

```html
<button popovertarget="menu">Open</button>
<div id="menu" popover>…</div>
```

```css
.menu-pop {
  opacity: 0;
  transform: translateY(-10px) scale(.97);
  transition:
    opacity .2s ease,
    transform .3s var(--ease-out-back),
    display .3s allow-discrete,
    overlay .3s allow-discrete;
}
.menu-pop:popover-open {
  opacity: 1;
  transform: none;
}
@starting-style {
  .menu-pop:popover-open {
    opacity: 0;
    transform: translateY(-10px) scale(.97);
  }
}
```

An accordion without JavaScript or measured heights:

```css
.acc-body {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows .4s var(--ease-out-expo);
}
details[open] .acc-body { grid-template-rows: 1fr; }
.acc-body > div { overflow: hidden; }
```

## Common mistakes

- **Naming everything.** One or two shared elements is a morph. Ten is a
  screensaver.
- **Long transitions on navigation.** Over 400ms and the page feels slower
  than it is.
- **A modal that is `display: none` one frame before it animates.** You need
  `@starting-style`, `allow-discrete`, or a visibility transition.
- **No focus management.** The CSS-only modal demos cannot trap focus. In
  production use `<dialog>` plus JS focus handling, or `inert` on the page.
- **Fake tabs.** Styled labels without `aria-selected` and arrow-key handling
  are not a tablist. The demo says so; do not copy it into a design system
  unchanged.
- **Animating the theme on every element.** Transition the consuming
  properties on the surfaces that change, not `* { transition: all .4s }`.

## Exercise — 50 min

Build a settings surface with:

1. A cross-document transition between an index and a detail page, with the
   shared header named.
2. A Day/Night swap using custom properties and `:has()`.
3. A modal with a visible close control, Escape-equivalent behaviour (a link
   back to the page), and a 300ms entrance.
4. One `<details>` accordion that animates open and closed.
5. A save action that morphs into a confirmation without moving surrounding
   layout.

Then disable transitions and confirm every state is still reachable and
understandable.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Scope | Whole page moves | Several elements | One or two persistent elements |
| Timing | > 600ms | 300–600ms | 150–400ms by type |
| Fallback | Broken without support | Usable | Complete and intentional |
| Focus | Lost after change | Visible | Managed or documented |
| Semantics | Div soup | Labels only | Native controls or full ARIA |
| Motion | Decorative | Signals change | Explains what persisted |
| Restraint | Everything animates | Some | Only state changes |

**12–14:** good. **9–11:** cut scope. **Below 9:** remove transitions until
the static version is correct, then add back one.

## Go deeper

- The View Transition API also supports same-document transitions via
  `document.startViewTransition()` — but that needs JS, which this lab avoids.
  The cross-document form is CSS-only.
- Chapter 13 of the UI/UX course covers overlays and focus behaviour.
- Test `popover` with keyboard: Tab to the trigger, Enter to open, Escape to
  dismiss, Tab through items. The platform handles most of it for free.
