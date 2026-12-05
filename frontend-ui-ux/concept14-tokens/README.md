# 14 · Design tokens

> A hex code is a decision nobody can find again.

## Why this matters

Up to now every demo has used Tailwind's default palette and one-off values:

```html
<div class="rounded-lg border-gray-200 bg-white p-5 text-gray-900">
  <button class="bg-indigo-600 px-4 py-2 text-[13px]">Save</button>
</div>
```

That works in a single page. It stops working at scale. Six months later the
product has `indigo-600`, `blue-600`, and a `#4f46e5` in an email template. The
"brand color" is now a guess. Nobody can change the primary action without a
find-and-replace across forty files.

A token system fixes this by giving each decision **one name and one place**. The
UI asks for `brand`, not a specific blue. Change the token, and every surface
updates — including dark mode.

This is not tooling for its own sake. It's the difference between a style guide
and a codebase that can follow it.

## The principle

**Name decisions by role, not by appearance. Keep one source of truth per
decision, and layer the tiers.**

### The three tiers

| Tier | Example | Used in UI? | Answers |
| --- | --- | --- | --- |
| **Primitive** | `brand-600`, `neutral-200` | No | What raw values exist? |
| **Semantic** | `surface`, `ink`, `border`, `brand`, `danger` | Yes | What is this for? |
| **Component** | `radius-card`, `shadow-pop` | Sometimes | What shape does this family share? |

Primitives are the paint box. Semantics are the decisions. Components are the
shared geometry of a component family.

**The critical rule:** UI code references the semantic tier only. The moment a
component uses `brand-600` directly, dark mode, rebranding, and contrast fixes all
have to touch that component.

### Naming rules

- **By role:** `surface`, `ink`, `border`, `danger`, `success`. Not `white`,
  `gray-900`, `red`, `green` — those are values, and values change.
- **One hop:** `brand` → `brand-600` is fine. `brand` → `primary` → `accent` →
  `brand-600` is a maze. Semantic tokens may alias a primitive, not each other.
- **No component names in the global tier.** `invoice-table-header-bg` is not a
  token; it's a class you haven't written yet.
- **Pairs, not leftovers:** every background needs an `on-*` foreground
  (`brand` / `on-brand`) so contrast is a decision, not an accident.

### What deserves a token

A value earns a token when it is **repeated**, **meaningful**, or **themed**:

- Colors by role — yes.
- Radii and shadows — yes, if they define a family.
- Spacing — usually the scale is the token; don't alias every step.
- One-off illustration colors — no. Use a primitive locally.

### Tokens in Tailwind v4

Tailwind v4 has no `tailwind.config.js` by default. You declare tokens in CSS with
`@theme`, and utilities are generated from the namespaces:

```css
@theme {
  --color-brand-600: oklch(0.51 0.19 264);
  --color-surface: oklch(1 0 0);
  --color-ink: oklch(0.2 0 0);
  --radius-card: 0.875rem;
  --shadow-card: 0 1px 2px oklch(0 0 0 / 0.06);
}
```

```html
<div class="rounded-card bg-surface text-ink shadow-card">…</div>
<button class="bg-brand text-on-brand">…</button>
```

Tailwind compiles these utilities to `var(--color-surface)`, which means the
variables are live: you can read them in JS, use them in canvas, and override
them per theme.

`@theme static` forces every declared variable into the output, even if no utility
uses it. Use it when semantic tokens reference primitive variables by name —
otherwise the primitive can be tree-shaken away and the alias breaks.

## Anatomy of a token layer

1. **Primitive ramps** — brand 50–900, plus the neutral ramp you already have.
2. **Semantic colors** — `surface`, `surface-muted`, `surface-raised`, `border`,
   `border-strong`, `ink`, `ink-muted`, `ink-subtle`.
3. **Feedback** — `brand`, `danger`, `success`, `warning`, each with a `soft`
   background and a text-safe value.
4. **On-colors** — `on-brand`, and equivalents for any filled surface.
5. **Shape** — `radius-control`, `radius-card`, `shadow-card`, `shadow-pop`.
6. **Motion** — `animate-rise`, `animate-fade` (chapter 17).
7. **A theme map** — one block that reassigns the semantic tier, nothing else.

## Tailwind in practice

The same card, raw values vs tokens:

```html
<!-- raw: every decision is local and unrepeatable -->
<div class="rounded-lg border-gray-200 bg-white p-5 shadow-sm">
  <p class="text-[13px] font-semibold text-gray-900">Billing</p>
  <p class="text-[15px] text-gray-500">Next charge on 14 Dec.</p>
  <button class="rounded-md bg-indigo-600 px-4 py-2 text-[13px] text-white">
    Update card
  </button>
</div>

<!-- tokenized: every decision points at one place -->
<div class="rounded-card border border-border bg-surface p-5 shadow-card">
  <p class="text-sm font-semibold text-ink">Billing</p>
  <p class="text-sm text-ink-muted">Next charge on 14 Dec.</p>
  <button class="rounded-control bg-brand px-4 py-2 text-sm font-semibold text-on-brand">
    Update card
  </button>
</div>
```

Using a token from JS:

```js
const brand = getComputedStyle(document.documentElement)
  .getPropertyValue("--color-brand")
  .trim();
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Color source | 4 blues across 3 files | One `brand` semantic token |
| Naming | `text-gray-500`, `#4f46e5` | `text-ink-muted`, `bg-brand` |
| Radii | `rounded`, `rounded-lg`, `rounded-2xl` | `rounded-control`, `rounded-card` |
| Type sizes | `text-[13px]`, `text-[15px]`, `text-xs` | One scale, semantic steps |
| Theme change | Find-and-replace | Remap the semantic tier |
| New page | Copies a previous page | Composes tokens |
| Audit | Impossible | Read the `@theme` block |

**The cost of refined:** you have to agree on names, and naming is design work.
You also add a layer of indirection — `bg-brand` doesn't tell you the hex at a
glance. That's the point: the hex is supposed to have one owner.

## Common mistakes

1. **Semantic names that are values.** `white`, `gray-100`, `blue` as tokens.
2. **Using primitives in components.** Dark mode then misses them.
3. **Too many tokens.** If two names always change together, they're one token.
4. **Too few tokens.** `color-1`, `color-2` is an unnamed palette.
5. **Component tokens everywhere.** `card-header-icon-color` is a class.
6. **No `on-*` pair.** Filled surfaces with borrowed text colors break contrast.
7. **Tokens only in Figma.** If the code doesn't read them, they're documentation.
8. **Aliasing semantic → semantic → semantic.** One hop, maximum.

## Exercise — 60 min

1. In the naive panel, list every raw color, radius, and font size you can see.
   Group them: how many blues? How many radii?
2. Write a `@theme` block with **one** brand ramp, **one** neutral semantic set,
   and the three feedback families.
3. Rebuild the card using semantic utilities only. No `indigo-*`, no
   `text-[13px]`, no `rounded-lg` left behind.
4. Add a dark remap in a `.dark` block that reassigns only semantic tokens. Check
   every text/background pair for AA contrast.
5. Verify in DevTools that the utilities compile to `var(--color-*)`, not a
   hard-coded value.

## Self-check rubric

- [ ] There is exactly one primitive ramp per hue, with no gaps you skip.
- [ ] Every UI color is referenced through a semantic token.
- [ ] Every filled surface has a matching `on-*` foreground.
- [ ] Radii and shadows come from a named shape scale.
- [ ] Changing one token updates every surface that uses it.
- [ ] No component file contains a raw hex or a primitive name.

## Go deeper

- Tailwind CSS v4 — "Theme variables" and the `@theme` directive.
- W3C Design Tokens Community Group — the draft JSON format, useful when tokens
  need to cross tools.
- *Refactoring UI* — the chapters on systems and consistency, read after this one.
