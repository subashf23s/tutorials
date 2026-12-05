# 07 · Grid

> Flexbox distributes one axis. Grid **composes two**.

## Why this matters

Every page shell is a 2D problem: a sidebar and a main area; a row of widgets that
spans differently at different widths; a form with labels in one column and
inputs in another. Flexbox can fake it with nested rows and fixed widths, and
that's exactly where layouts become brittle.

Grid lets you define the structure first, then place things into it — and
container queries let a *component* respond to the space it's given rather than
the size of the window.

## The principle

**Define tracks, then place items. Let components query their container, not the
viewport.**

Three rules carry most of the chapter:

1. **`minmax(0, 1fr)`, not `1fr`,** when content might overflow.
2. **Explicit grid for structure, `auto-fit` for collections.**
3. **Container queries for components, media queries for pages.**

### Explicit vs implicit

An explicit grid has declared tracks (`grid-cols-3`, `grid-rows-2`). Anything
that doesn't fit spills into *implicit* tracks, which are auto-sized by default.
That's why a 4th item in a 3-column grid sometimes looks taller or narrower than
the others — it landed in an implicit row.

For deliberate composition, declare both dimensions or use `grid-flow-dense` to
fill holes. For collections, let `auto-fit` do the work.

### The `1fr` overflow trap

`1fr` is shorthand for `minmax(auto, 1fr)`. The `auto` minimum means "at least
min-content" — so a long unbreakable string (a UUID, a URL, a long word) expands
the track and blows out the container.

```html
<!-- can overflow -->
<div class="grid grid-cols-[1fr_1fr]">

<!-- safe -->
<div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
```

Tailwind's `grid-cols-3` already compiles to `repeat(3, minmax(0, 1fr))`, so it's
safe. Arbitrary track lists are not. If text should truncate, the item still needs
`min-w-0`.

### Explicit vs `auto-fit`

```html
<!-- 3 fixed columns: good for a shell, bad for a card collection -->
<div class="grid grid-cols-3 gap-6">

<!-- as many ~16rem columns as fit, always filling the row -->
<div class="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-6">
```

`auto-fit` collapses empty tracks; `auto-fill` keeps them. For card collections
you almost always want `auto-fit`.

### Container queries

Media queries ask "how wide is the window?" Container queries ask "how wide is
the box I'm in?" — which is the question a component actually cares about.

```html
<div class="@container">
  <div class="grid grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
    <!-- reflows based on the wrapper's width -->
  </div>
</div>
```

This is how a card grid should behave inside a dashboard: put it in a wide main
column and it shows three across; drop the same component into a sidebar and it
shows one — with no extra viewport breakpoints to maintain.

### Grid or flex?

| Use grid when | Use flex when |
| --- | --- |
| Two dimensions (rows *and* columns) | One dimension (a row or a column) |
| You want items to align across rows | Items size to their content |
| The shell/layout structure | Toolbars, nav bars, button groups |
| Overlapping placed items | Wrapping tag lists |

A good default: **grid for the page, flex for the contents of each cell.**

## Anatomy of a dashboard shell

1. **App shell** — `grid lg:grid-cols-[14rem_1fr]`, sidebar + main.
2. **Sidebar** — fixed track, its own scroll (`h-dvh sticky top-0`).
3. **Main** — `min-w-0` so long content can't widen the shell.
4. **Page header** — flex: title left, actions right.
5. **Widget region** — `@container`, so the collection adapts to the main column.
6. **Widget grid** — `grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3`.
7. **Spanning widget** — a chart that takes `col-span-2` or `-3`.
8. **Gap** — one value per grid (`gap-4` tight, `gap-6` roomy).

## Tailwind in practice

The shell:

```html
<div class="grid min-h-dvh grid-cols-1 lg:grid-cols-[14rem_1fr]">
  <aside class="hidden border-r border-neutral-200 lg:block">…</aside>
  <main class="min-w-0 p-6">…</main>
</div>
```

A widget region that adapts to its column, not the window:

```html
<section class="@container">
  <div class="grid grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
    <article class="rounded-xl border p-5">Stat</article>
    <article class="rounded-xl border p-5">Stat</article>
    <article class="rounded-xl border p-5">Stat</article>
    <article class="rounded-xl border p-5 @md:col-span-2 @2xl:col-span-3">
      Chart
    </article>
  </div>
</section>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Shell | Fixed `w-56` sidebar + flex row | `grid-cols-[14rem_1fr]`, stacks below `lg` |
| Widgets | Hardcoded 3 columns | Container query: 1 → 2 → 3 |
| Widening | `1fr` tracks overflow | `minmax(0,1fr)` + `min-w-0` |
| Span | Fixed widths per card | `col-span` at container breakpoints |
| Gap | Per-card margins | One `gap-*` |
| Small screens | Sidebar squeezes content | Sidebar moves above main |

**The cost of refined:** container queries add a mental layer ("what width is
*this* box?"), and `@container` wrappers multiply. Use them where components
genuinely get reused in different slots — not on every div.

## Common mistakes

1. **`1fr` with long content.** Overflow you can't explain; fix with `minmax(0,1fr)`
   and `min-w-0`.
2. **Grid for a nav bar.** Overkill; flex is clearer.
3. **Magic numbers.** `grid-cols-[17.5rem_1fr]` — where did 17.5 come from?
4. **Nested grids fighting.** Three levels of grid with different gaps.
5. **Media queries for components.** The card breaks in a narrow sidebar while the
   window is wide.
6. **Forgetting implicit rows.** A 7th card lands in an auto row and changes height.

## Exercise — 45 min

The refined demo has a width slider. Use it before you read further.

1. Drag the slider from 1000px to 300px and note the exact container widths where
   the grid changes from 3 → 2 → 1 columns.
2. Rebuild the naive shell: sidebar + main, stacking below `lg`.
3. Put the widget grid inside `@container` and make it reflow at `@md` and `@2xl`.
4. Make the chart card span the full width of the widget grid at `@md` and above.
5. Verify no horizontal scroll at 320px.

## Self-check rubric

- [ ] The shell is grid, the contents of the cells are flex.
- [ ] Any `1fr` track that contains user text uses `minmax(0,1fr)` or `min-w-0`.
- [ ] The widget grid reflows based on its container, not the viewport.
- [ ] At least one widget spans multiple tracks at a larger size.
- [ ] There is exactly one gap value per grid.

## Go deeper

- *Every Layout* — "The Grid" and "The Sidebar."
- MDN — CSS Grid Layout, especially `minmax()` and implicit tracks.
- Tailwind docs — Container queries.
