# 15 · Component variants

> One button, six looks. Not six buttons that look similar.

## Why this matters

Every product starts with one button. By month six there are fourteen: the
marketing one, the checkout one, the one somebody built for a modal at 11pm. They
have four radii, three heights, and two blues that were supposed to be the same.

Variants are how you keep “one button” true while still expressing hierarchy. The
goal is not fewer designs — it's **one design with controlled axes**.

The failure mode is equally common: a “variants” API that is really a bag of
booleans (`primary`, `large`, `hasIcon`, `danger`, `loading`, `fullWidth`…) where
nobody knows which combinations are legal. That's props soup. The button still
drifts; now it drifts inside a component.

## The principle

**Separate anatomy from axes. Compose a small number of orthogonal variants;
never enumerate combinations.**

### Anatomy

A button is a container with slots:

1. **Container** — owns hit area, radius, background, border, focus ring.
2. **Label** — owns type size and weight.
3. **Leading icon** — optional, `aria-hidden`.
4. **Spinner** — replaces or precedes the label while busy.
5. **Trailing icon** — optional, for “open” or “next”.

Anatomy is fixed. Variants only change how those slots are painted and sized.

### Axes

Choose a small set of independent decisions. Three is usually enough:

| Axis | Values | Question |
| --- | --- | --- |
| **Intent** | primary, secondary, ghost, danger | How much does this matter? |
| **Size** | sm, md, lg | How dense is the surface? |
| **Shape** | default, pill, icon-only | Is it a control or an affordance? |

State — default, hover, active, focus-visible, disabled, loading — is **not** a
variant prop. It's the element's actual state, expressed with real CSS pseudo-
classes and real attributes (`disabled`, `aria-busy`, `aria-pressed`).

### Composition, not enumeration

With 4 intents × 3 sizes × 3 shapes you have 36 combinations. Enumerating them
means 36 class names, 36 chances to drift.

Composing them means three maps applied in order:

```txt
base + intent[value] + size[value] + shape[value]
```

36 combinations, four sources of truth. Add a new intent and every size and
shape inherits it for free.

### Defaults and legality

- **One default per axis.** Most call sites should pass nothing.
- **Make illegal states unrepresentable.** An icon-only button has no label slot;
  don't let a caller pass both an icon-only shape and visible text.
- **Don't expose arbitrary values.** `size="17px"` is how systems die. If a size
  is missing, add it to the scale — don't let the call site invent it.

### Naming

Name the axis value by **meaning**: `danger`, not `red`; `secondary`, not
`outline-gray`; `sm`, not `32`. Meaning survives a redesign. Values don't.

## Anatomy of a variant set

1. **Base** — layout, focus ring, transition, disabled cursor. Shared by all.
2. **Intent map** — background, text, border, hover, focus color.
3. **Size map** — height, padding, type size, gap.
4. **Shape map** — radius, aspect ratio, padding for icon-only.
5. **Content slots** — label, icon, spinner.
6. **State CSS** — `:hover`, `:focus-visible`, `:active`, `[disabled]`,
   `[aria-busy]`.
7. **A gallery** — every intent at every size, on one page, so drift is visible.

## Tailwind in practice

A composition map in plain JS (the same idea as CVA in React):

```js
const base =
  "inline-flex items-center justify-center gap-2 font-semibold " +
  "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:cursor-not-allowed";

const intent = {
  primary: "bg-brand text-on-brand hover:bg-brand-strong focus-visible:outline-brand",
  secondary: "border border-border-strong bg-surface text-ink hover:bg-surface-muted",
  ghost: "text-ink-muted hover:bg-surface-muted hover:text-ink",
  danger: "bg-danger-soft text-danger hover:bg-danger hover:text-white",
};

const size = {
  sm: "h-8 rounded-control px-3 text-xs",
  md: "h-10 rounded-control px-4 text-sm",
  lg: "h-12 rounded-control px-5 text-base",
};

const classes = [base, intent[intentName], size[sizeName]].join(" ");
```

Used from markup with data attributes:

```html
<button data-intent="primary" data-size="md">Save changes</button>
<button data-intent="secondary" data-size="sm">Cancel</button>
<button data-intent="danger" data-size="md">Delete invoice</button>
```

Then one gallery renders the matrix, so you review the system rather than each
screen:

```html
<!-- generated from the map; do not hand-write 36 buttons -->
<button class="…">Primary / SM</button>
<button class="…">Primary / MD</button>
<!-- … -->
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Source | 12 hand-built buttons | One base + three maps |
| Heights | 20, 24, 28, 32, 40px | 32 / 40 / 48px |
| Radii | none, sm, md, lg, full | One `radius-control` |
| Blues | 3 shades, 2 gradients | One `brand` token |
| Icon buttons | 18–32px, no label | 44px target, `aria-label` |
| States | Hover only, sometimes | All six, shared |
| New intent | Copy a button and edit | Add one map entry |
| Review | Screen by screen | The gallery at a glance |

**The cost of refined:** the map is a small abstraction you have to maintain, and
some genuinely bespoke button (a pricing-page CTA with a gradient) won't fit.
That's fine — make it explicit as a one-off, outside the system, and expect it to
be audited.

## Common mistakes

1. **Boolean soup.** `primary large danger loading` — which combinations are legal?
2. **Enumerating every combination.** `primary-sm`, `primary-md`, `danger-sm`…
3. **State as a prop.** Passing `hover={true}` instead of using `:hover`.
4. **Size changing radius.** Now the shape scale is meaningless.
5. **Raw values in the API.** `size="17px"`, `color="#4f46e5"`.
6. **A default that isn't used.** If 80% of call sites pass `secondary`, make it
   the default.
7. **Icon-only without a label.** Invisible to screen readers unless `aria-label`.
8. **Drift in the gallery.** If the matrix isn't rendered from the same map, it
   will lie.

## Exercise — 45 min

1. In the naive panel, count unique heights, radii, and blues. Write the numbers
   down — they're the cost of no system.
2. Define three axes (intent, size, shape) and one default per axis.
3. Build the base + maps. Render a gallery of 4 intents × 3 sizes from the map.
4. Add a real loading state (`aria-busy`, stable width) and a disabled state
   (readable, not actionable). Neither is a variant.
5. Tab through the gallery: every button must show a visible focus ring, and the
   icon-only ones must announce a name.

## Self-check rubric

- [ ] Anatomy is shared; only the axes vary.
- [ ] Every axis has a default and a documented set of legal values.
- [ ] States use pseudo-classes/attributes, not props.
- [ ] Size never changes radius, and state never changes layout.
- [ ] Icon-only buttons are ≥44px and have `aria-label`.
- [ ] The gallery is generated from the same map used in production.

## Go deeper

- *Refactoring UI* — “Systems” and “Hierarchy” chapters.
- class-variance-authority (CVA) docs — the type-safe React expression of this
  exact idea, useful even if you stay framework-free.
- Tailwind CSS — `data-*` variants and `aria-*` variants for stateful styling.
