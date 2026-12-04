# 04 · Color

> Most bad palettes fail on **value**, not hue.

## Why this matters

Color is the first thing people praise and the last thing they can explain. That
makes it easy to fake — a gradient here, a saturated accent there — and easy to
get catastrophically wrong, because color is the one lever with a hard
accessibility floor: **4.5:1** for body text, **3:1** for large text and UI
boundaries.

A palette that fails contrast isn't "a stylistic choice." It's unreadable for a
meaningful share of your users, in daylight, on a cheap laptop.

## The principle

**Build ramps, assign roles, and measure contrast.**

Three ideas carry the whole chapter:

1. **Value does the work.** Lightness contrast is what creates hierarchy and
   legibility. Hue is identity. Chroma is emphasis.
2. **Ramps, not swatches.** One hue, 9–11 steps. You never pick "a blue"; you
   pick `blue-600` for the action and `blue-50` for its tinted background.
3. **Roles, not colors.** Neutrals for structure, brand for action and identity,
   semantic for status. A color should never have two jobs.

### The three properties

| Property | What it controls | Failure mode |
| --- | --- | --- |
| **Hue** | Identity (blue vs green) | Too many hues = no identity |
| **Chroma / saturation** | Emphasis, energy | Saturated large areas are exhausting |
| **Value / lightness** | Hierarchy, readability | Low value contrast = invisible text |

If two colors feel "muddy" or "clashing," the problem is almost always that they
share a value. Fix the lightness, not the hue.

### Ramps

Tailwind's palette is already a set of ramps: `50` (near-white tint) through
`950` (near-black shade). Use them by role:

```
50   surface tint, badges
100  hover on tinted surfaces
200  borders on tinted surfaces
300  disabled text on tinted surfaces
400  placeholder text        ← rarely passes contrast for body
500  muted text / icons
600  primary action, links
700  hover on primary
800  headings
900  body text
950  near-black headings
```

In practice you'll use **three or four steps per role**, not all eleven.

### Roles

| Role | Examples | Rule |
| --- | --- | --- |
| **Neutral** | Backgrounds, surfaces, borders, body text | 80–90% of the page |
| **Brand** | Primary buttons, links, active states, focus rings | One hue, used sparingly |
| **Semantic** | Success, warning, danger, info | Never reuse brand hue for these |

A green brand and a green "success" state will eventually collide. Keep them
separate even when they look similar.

### Contrast is math, not taste

WCAG 2.2 AA thresholds:

| Content | Minimum ratio |
| --- | --- |
| Body text (< 24px regular) | **4.5:1** |
| Large text (≥ 24px, or ≥ 18.66px bold) | **3:1** |
| UI components, borders, focus rings, icons | **3:1** |
| AAA body text | 7:1 |

Two practical consequences:

- `text-neutral-400` on white is roughly **2.9:1**. It is not "subtle." It's
  unreadable for many people.
- White text on a saturated yellow is usually **< 2:1**. Yellow needs dark text.

### Never encode meaning in color alone

A red dot for "error" fails for the ~8% of men with red-green color vision
deficiency, and for anyone reading in grayscale. Pair color with an icon, a
label, or a shape.

### Tint your neutrals

Pure gray next to a saturated brand color looks dead. Add a tiny amount of the
brand hue to your grays — `oklch(0.55 0.01 265)` instead of `oklch(0.55 0 0)` —
and the palette reads as one system. Tailwind's `slate` and `zinc` exist for
this reason.

## Anatomy of a palette

1. **Neutral ramp** — background, surface, border, muted text, body, heading.
2. **Brand ramp** — 50 → 950. `600` is usually the action color; `50` the tint.
3. **Semantic set** — each with four forms: `bg-subtle`, `border`, `text`,
   `solid`. Don't invent per-component greens.
4. **Focus ring** — brand-tinted, 2px offset, visible on every background.
5. **Selection / highlight** — often forgotten, always noticed.

## Tailwind in practice

A button that passes contrast and has a visible focus state:

```html
<button class="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white
               transition-colors hover:bg-indigo-700
               focus-visible:outline-2 focus-visible:outline-offset-2
               focus-visible:outline-indigo-600">
  Start free
</button>
```

A tinted surface with text that still passes:

```html
<div class="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
  <p class="text-sm font-medium text-indigo-900">Tax estimate ready</p>
  <p class="mt-1 text-sm text-indigo-700">Based on 14 invoices this quarter.</p>
</div>
```

Semantic status, with shape as well as color:

```html
<span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
  <svg aria-hidden="true" class="size-3.5" ...></svg>
  Paid
</span>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Palette | Six unrelated hues for icons | One brand hue + neutral ramp |
| Heading | Gradient text | Solid near-black |
| Body text | `text-gray-400` on white (2.9:1) | `text-neutral-600` (7:1+) |
| Primary CTA | Yellow with white text (~1.5:1) | Indigo-600 with white (4.5:1+) |
| Status | Red text for "saved" | Emerald badge + icon + label |
| Backgrounds | Pure white everywhere | Neutral-50 page, white cards |
| Emphasis | Saturation everywhere | Saturation reserved for actions |

**The cost of refined:** a restrained palette is less immediately "exciting," and
one accent color means you can't color-code everything. That's the point — color
is a budget. Spend it where the user must act.

## Common mistakes

1. **Low-contrast gray body text.** The single most common accessibility failure
   on the web.
2. **Saturated backgrounds behind saturated text.** Both compete; both lose.
3. **Brand color doubling as success/error.** They will collide.
4. **Color-only status.** Add an icon or label.
5. **Pure black (`#000`) and pure white (`#fff`).** Harsh, and it leaves no room
   for elevation. Use near-black and off-white.
6. **Too many hues.** Six accent colors means no accent.
7. **Gradient text.** Nearly always unreadable at small sizes, and it can't be
   themed.

## Exercise — 45 min

**Part A: build a ramp (20 min).** Pick one hue (e.g. 265 for indigo). Define
nine steps in `oklch()` with the hue fixed, chroma rising to the middle and
falling at the ends, and lightness descending. Put them in a `<style>` block in
the demo.

**Part B: assign roles (15 min).** Map your ramp to: page background, surface,
border, muted text, body text, heading, primary action, primary hover, tinted
surface.

**Part C: measure (10 min).** Use the contrast table at the bottom of the demo
(it computes live). Verify these pairs:

- body text on page background ≥ 4.5:1
- white on your primary action ≥ 4.5:1
- primary action on its tinted surface ≥ 3:1
- border on surface ≥ 3:1 (for UI boundaries)

If a pair fails, change the *value*, not the hue.

## Self-check rubric

- [ ] My palette has one brand hue and one neutral ramp, nothing else.
- [ ] Every text/background pair I use is ≥ 4.5:1, or is genuinely large text at ≥ 3:1.
- [ ] Status colors are paired with an icon or label.
- [ ] I can name the role of every color on the page.
- [ ] Focus rings are visible on both light and tinted surfaces.

## Go deeper

- *Refactoring UI* — Chapter 5, "Working with color."
- WCAG 2.2 → Understanding Success Criterion 1.4.3 (Contrast, Minimum).
- OKLCH Color Picker (oklch.com) — build a ramp by hand once; it changes how you
  see palettes.
