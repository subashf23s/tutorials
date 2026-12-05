# 08 · Responsive

> Mobile-first is not a media query order. It's a constraint that forces you to
> decide what matters.

## Why this matters

More than half of real traffic is on a phone, and a big share of desktop users
run at 125–200% zoom. If your page only works at 1440px, it doesn't work.

Reflow is also a hard accessibility requirement: **WCAG 1.4.10** says content
must be usable at a viewport width of 320 CSS pixels without horizontal scrolling
(except for genuinely two-dimensional content like data tables or maps).

The good news: responsive design is mostly the same three decisions repeated —
what stacks, what grows, and what gets hidden.

## The principle

**Design at the narrowest width first. Let content decide the breakpoint. Use
fluid values where the content is continuous, and stepped values where it
changes shape.**

Three habits:

1. **Base styles are the mobile styles.** `sm:` and up add complexity.
2. **Breakpoints are content decisions.** Add one where the layout *breaks*, not
   where a device catalog says so.
3. **Fluid where smooth, stepped where structural.** Type and section padding can
   interpolate; column counts and navigation patterns should snap.

### Mobile-first, concretely

```html
<!-- WRONG: desktop-first, then undo it -->
<div class="grid grid-cols-3 max-md:grid-cols-1">

<!-- RIGHT: one column by default, three when there's room -->
<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
```

The second version is shorter, has no `max-*` overrides, and degrades gracefully
if a new breakpoint is added between them.

Tailwind's default breakpoints are a fine starting vocabulary:

| Prefix | Min width |
| --- | --- |
| (none) | 0 |
| `sm:` | 40rem / 640px |
| `md:` | 48rem / 768px |
| `lg:` | 64rem / 1024px |
| `xl:` | 80rem / 1280px |
| `2xl:` | 96rem / 1536px |

But "fine defaults" are not "your breakpoints." If a card row breaks at 712px,
write `min-[712px]:`. A custom breakpoint is a documented decision; a device name
is a guess.

### Fluid type and space

For continuous values, interpolate instead of stepping:

```html
<h1 class="text-[clamp(2rem,5vw,4rem)] leading-[1.05] tracking-tight">
  Pricing work you've never done
</h1>

<section class="py-[clamp(3rem,8vw,7rem)]">
```

Two guardrails:

- **Don't use `clamp()` for body text size.** Readers set their own size; respect
  it. Fluid type is for display headings.
- **Don't use `clamp()` for component spacing.** Consistency beats smoothness
  inside a card; fluid section padding is where it pays off.

### Touch, height, and reflow

- **Targets:** 24×24 CSS px minimum (WCAG 2.5.8 AA), 44×44 recommended. Padding,
  not font-size, is how you get there.
- **Viewport height:** use `min-h-dvh`, not `min-h-screen`. Mobile browser chrome
  makes `100vh` taller than the visible area.
- **Tables:** wrap in `overflow-x-auto` with a hint that it scrolls. Do not
  collapse a comparison table into cards — you destroy the comparison.
- **Images:** `max-w-full h-auto`, explicit `width`/`height` to avoid layout
  shift, `srcset`/`sizes` for real payload savings.
- **Don't hide content.** Hiding a section below `md` is a content decision, not
  a responsive one. Stack, shorten, or scroll it instead.

## Anatomy of a responsive page

1. **Header** — logo + actions; nav scrolls or collapses depending on priority.
2. **Hero** — stacks; headline is fluid; CTAs full-width on mobile, inline on
   desktop.
3. **Feature grid** — 1 → 2 → 3 columns, driven by content width.
4. **Table / comparison** — horizontal scroll container, not a card pile.
5. **Media** — aspect-ratio boxes, `max-w-full`.
6. **Footer** — stacks into 1 or 2 columns; links stay tappable.
7. **Section padding** — fluid, but bounded.

## Tailwind in practice

A hero that works from 320 to 1440:

```html
<section class="px-6 py-[clamp(3rem,8vw,7rem)]">
  <div class="mx-auto max-w-4xl">
    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
      Freelance finance
    </p>

    <h1 class="mt-3 text-balance text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.05] tracking-tight">
      Know exactly what you earned this month.
    </h1>

    <p class="mt-4 max-w-xl text-lg leading-relaxed text-neutral-600">
      Ledgerly turns scattered invoices into one clear number.
    </p>

    <!-- full-width on touch, inline on pointer devices -->
    <div class="mt-8 flex flex-col gap-3 sm:flex-row">
      <a class="rounded-lg bg-neutral-900 px-6 py-3 text-center text-sm font-semibold text-white">
        Start free
      </a>
      <a class="rounded-lg border border-neutral-300 px-6 py-3 text-center text-sm font-semibold">
        See how it works
      </a>
    </div>
  </div>
</section>
```

A collection that never needs a device list:

```html
<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Container | Fixed `w-[1100px]` | Fluid, `max-w-*` + padding |
| Columns | Always 3 | 1 → 2 → 3 |
| Headline | Fixed `text-5xl` | `clamp(2rem, 6vw, 4rem)` |
| CTAs | 28px tall, side by side | 44px tall, stacked then inline |
| Hero height | `h-screen` | `min-h-dvh`, content-sized |
| Body measure | Full width on mobile | Padded, capped measure |
| Section padding | Fixed `p-2` | Fluid `clamp()` |

**The cost of refined:** fluid type can look slightly different on every device,
which makes pixel-perfect QA impossible. That's a feature — you're designing a
range, not a screenshot. Just make sure the *bounds* are tested.

## Common mistakes

1. **Desktop-first `max-*` overrides.** They multiply and contradict each other.
2. **Device-name thinking.** "iPad breakpoint" is not a thing; content width is.
3. **Fixed pixel widths.** `w-[1200px]` guarantees horizontal scroll on phones.
4. **Tiny tap targets.** 24px icons with no padding fail WCAG 2.5.8.
5. **Hiding primary content on mobile.** Users on phones are not second-class.
6. **`h-screen` heroes.** The address bar eats the bottom.
7. **No zoom testing.** 200% zoom is a normal setting, not an edge case.
8. **Fluid body text.** `clamp()` on paragraphs fights user font-size settings.

## Exercise — 45 min

1. Open the naive panel at 320px. List every failure (there are at least six).
2. Rebuild it so it works at **320, 768, and 1440** with no horizontal scroll.
3. Requirements:
   - Headline is fluid, between 2rem and 4rem.
   - CTAs are at least 44px tall and full-width below `sm`.
   - Feature cards go 1 → 2 → 3 columns.
   - The comparison table scrolls horizontally instead of collapsing.
4. Then set your browser zoom to 200% at 1280px width. Everything should still
   reflow without horizontal scrolling.

## Self-check rubric

- [ ] No horizontal scroll at 320px (and at 1280px / 400% zoom).
- [ ] Base styles are the mobile styles; `sm:`/`md:` only add.
- [ ] Every interactive target is at least 44px tall.
- [ ] The headline uses `clamp()`; body text does not.
- [ ] No content is `hidden` below a breakpoint unless it's genuinely redundant.

## Go deeper

- *Responsive Web Design* — Ethan Marcotte, A List Apart (2010). Still the
  clearest statement of the idea.
- WCAG 2.2 → 1.4.10 Reflow, and 2.5.8 Target Size (Minimum).
- Utopia (utopia.fyi) — generate a fluid type and space scale with real bounds.
