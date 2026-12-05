# 16 · Theming

> Dark mode is not an inversion. It's a second set of design decisions with the
> same names.

## Why this matters

The first dark mode is always a filter: flip the background, flip the text,
ship it. It looks fine on the settings page and falls apart everywhere else.
White cards glow in the dark. Shadows disappear. The brand blue vibrates against
near-black. A `<select>` renders as a white box because nobody set
`color-scheme`.

Theming done properly is a **remap of the semantic tier** from chapter 14. The
components don't know a theme exists. `bg-surface` was always the right
instruction; only the value behind `surface` changes.

That's why tokens came first. Without them, dark mode is a find-and-replace
through every component.

## The principle

**Theme by remapping semantic tokens, never by styling components per theme.**

- One `.dark` (or `[data-theme="dark"]`) block reassigns the semantic tier.
- Components use `bg-surface`, `text-ink`, `border-border` — never `dark:*` for
  their core colors.
- Every token pair (`surface`/`ink`, `brand`/`on-brand`) is contrast-checked in
  **both** themes.

### The three modes

| Mode | Behavior |
| --- | --- |
| **Light** | Explicit choice, persisted |
| **Dark** | Explicit choice, persisted |
| **System** | Follows `prefers-color-scheme`, listens for changes |

Offer all three. "System" is the correct default: it respects the user's OS
decision without forcing them to find your toggle.

### Dark is not inverted light

| Decision | Light | Dark |
| --- | --- | --- |
| Page background | Near-white | Near-black, **not** `#000` |
| Raised surfaces | White + shadow | Lighter surface, shadow barely reads |
| Borders | Subtle gray | Lighter gray, more visible |
| Body text | Near-black | Near-white at ~90%, **not** `#fff` |
| Brand | Saturated | Slightly lighter, desaturated |
| Shadows | Soft, visible | Deep, mostly for separation |
| Images | Normal | Dim slightly; don't invert photos |
| Native controls | `color-scheme: light` | `color-scheme: dark` |

Pure black plus pure white produces halation — text that appears to glow and
smear. Use `oklch(0.17 …)` and `oklch(0.96 …)` instead of the extremes.

### Elevation in the dark

In light mode, a card lifts with a shadow. In dark mode, shadows vanish into the
background. Elevation has to come from **surface lightness**:

```txt
canvas   → surface-muted  (darkest)
card     → surface        (mid)
popover  → surface-raised (lightest)
```

That's why the token set has three surface steps. If dark mode only has one
background, every layer collapses into the same plane.

### No flash

Theme must be applied **before first paint**, in the document head:

```html
<script>
  (function () {
    const saved = localStorage.getItem("theme");
    const dark =
      saved === "dark" ||
      (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  })();
</script>
```

Put it before the stylesheet link. A flash of white is a bug users notice
immediately at night.

## Anatomy of a theme

1. **Semantic tier** — the only thing a theme may reassign.
2. **`.dark` block** — every semantic token, including `on-*` pairs and shadows.
3. **`color-scheme`** — makes native form controls, scrollbars, and autofill
   match.
4. **Mode control** — Light / Dark / System, with `aria-pressed`.
5. **Persistence** — `localStorage`, read before paint.
6. **System listener** — `matchMedia(...).addEventListener("change", …)`.
7. **Contrast audit** — every pair, both themes.
8. **Media policy** — dim images with a filter; never invert them.

## Tailwind in practice

Declare dark as a class variant, then remap the variables:

```css
@custom-variant dark (&:where(.dark, .dark *));

@layer base {
  .dark {
    --color-surface: oklch(0.17 0.005 264);
    --color-surface-muted: oklch(0.14 0.005 264);
    --color-surface-raised: oklch(0.22 0.006 264);
    --color-border: oklch(0.29 0.006 264);
    --color-ink: oklch(0.96 0.002 264);
    --color-ink-muted: oklch(0.73 0.005 264);
    --color-brand: oklch(0.72 0.14 264);
    --color-on-brand: oklch(0.16 0.01 264);
    color-scheme: dark;
  }
}
```

Components stay theme-blind:

```html
<div class="rounded-card border border-border bg-surface text-ink shadow-card">
  …
</div>
```

The control, with all three modes:

```html
<div role="group" aria-label="Theme">
  <button data-theme="light" aria-pressed="false">Light</button>
  <button data-theme="dark" aria-pressed="false">Dark</button>
  <button data-theme="system" aria-pressed="true">System</button>
</div>
```

```js
const root = document.documentElement;
const media = matchMedia("(prefers-color-scheme: dark)");

function apply(mode) {
  const dark = mode === "dark" || (mode === "system" && media.matches);
  root.classList.toggle("dark", dark);
  localStorage.setItem("theme", mode);
}

media.addEventListener("change", () => {
  if ((localStorage.getItem("theme") || "system") === "system") apply("system");
});
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Mechanism | `dark:*` sprinkled on components | Semantic tokens remapped once |
| Coverage | Some cards, not others | Every surface, border, and text |
| Background | Pure black | Near-black with three surface steps |
| Text | Pure white | `ink` at ~96%, muted steps below |
| Brand | Same saturated blue | Lighter, desaturated |
| Shadows | Unchanged | Re-tuned for dark |
| Native controls | White select boxes | `color-scheme: dark` |
| Modes | A checkbox | Light / Dark / System |
| Flash | White flash, then dark | Applied before paint |

**The cost of refined:** a second full audit of every color pair, and occasional
one-off fixes for illustrations or brand marks. The alternative is a theme that
looks 80% done on every screen — which reads as broken.

## Common mistakes

1. **Pure black + pure white.** Halation; use near-extremes.
2. **Styling components with `dark:*`.** Coverage will be incomplete forever.
3. **White cards left in dark mode.** The most common real-world bug.
4. **No raised surfaces.** Everything flattens into one plane.
5. **Unchanged brand saturation.** Vibrates on dark backgrounds.
6. **Forgetting `color-scheme`.** Native selects, date pickers, and autofill
   betray the theme.
7. **No “System” option.** Users toggle twice a day otherwise.
8. **Flash of light.** Apply the theme before first paint.
9. **Inverting images and logos.** Dim them instead.
10. **Assuming dark mode fixes contrast.** Dark surfaces have their own AA
    failures.

## Exercise — 60 min

1. Toggle the naive panel to dark. List every element that didn't follow.
2. Map each failure to a semantic token: which one was missing, or which
   component bypassed it?
3. Build the `.dark` remap. Do not add a single `dark:` utility to a component.
4. Add the three-mode control and the pre-paint script.
5. Run a contrast checker on `ink`/`surface`, `ink-muted`/`surface`,
   `on-brand`/`brand`, and `danger`/`danger-soft` in both themes.
6. Check a `<select>`, an autofilled input, and the scrollbar.

## Self-check rubric

- [ ] Dark mode changes variables, not component classes.
- [ ] Three surface steps exist and elevation reads correctly in both themes.
- [ ] Every semantic pair passes AA in both themes.
- [ ] `color-scheme` is set, and native controls match.
- [ ] Light / Dark / System all work, and the choice persists.
- [ ] No flash of the wrong theme on load.
- [ ] Images and logos are dimmed, not inverted.

## Go deeper

- Material Design — “Dark theme” guidance on elevation and desaturation.
- Apple Human Interface Guidelines — Dark Mode.
- WCAG 2.2 — contrast minimums; test both themes, not just light.
- web.dev — “prefers-color-scheme” and preventing theme flash.
