# 05 · Layout

> Containment is the difference between a page and a mess.

## Why this matters

Most "bad layout" is not a missing grid. It's a missing **decision about width**.

At 1440px, a paragraph that spans the full window is ~180 characters wide — three
times the readable measure. A card grid with no max-width stretches until each
card is the size of a billboard. A hero with a 60rem container looks great on
your monitor and cramped on a laptop.

The fix is a small vocabulary of widths, applied on purpose.

## The principle

**Constrain the reading width, define one container, and let exactly one thing
break it deliberately.**

Three widths cover almost every page:

| Width | Typical value | Used for |
| --- | --- | --- |
| **Prose** | `max-w-prose` (65ch) | Body copy, articles, forms |
| **Content** | `max-w-4xl`–`max-w-6xl` (56–72rem) | Page sections, card grids, headers |
| **Full-bleed** | `w-full` | Background bands, hero images, maps |

The rule: **backgrounds go full-bleed; content inside them stays constrained.**
A dark CTA band can touch both edges of the viewport, but its text still lives in
a `max-w-4xl` wrapper.

### The container pattern

```html
<section class="bg-neutral-900">              <!-- full-bleed surface -->
  <div class="mx-auto max-w-4xl px-6 py-20">  <!-- constrained content -->
    ...
  </div>
</section>
```

`mx-auto` centers the constrained box; `px-6` guarantees breathing room at
narrow widths, where the max-width no longer applies. **Never** put `px-*` on the
full-bleed element — it will eat into the band at wide widths.

### Reading order

DOM order is tab order. If you visually reorder with `order-*` or absolute
positioning, keyboard users get a different page than sighted mouse users. Treat
visual order and DOM order as the same constraint, not two.

Rule of thumb: if you can't reach the layout you want without reordering, the
content hierarchy is unclear. Fix the content, not the CSS.

### Vertical rhythm

Horizontal containment gets the attention; vertical rhythm gets the results.
Decide on **two** section spacings and reuse them:

- `py-16` for standard sections
- `py-24` for major transitions (hero, final CTA)

Then a consistent internal rhythm: `mt-3` label→heading, `mt-4` heading→deck,
`mt-8` deck→body. (This is chapter 02 applied at page scale.)

### Deliberate breakout

If everything is 65ch, long pages feel monotonous — and some content (tables,
figures, code) genuinely needs more room. Break out **once**, with a reason:

```html
<!-- prose -->
<div class="mx-auto max-w-prose px-6">...</div>

<!-- wide figure: same center, wider box -->
<figure class="mx-auto mt-10 max-w-4xl px-6">...</figure>

<!-- back to prose -->
<div class="mx-auto max-w-prose px-6">...</div>
```

Breaking the grid by 4px by accident is sloppy. Breaking it by 20rem on purpose
is composition.

## Anatomy of an article page

1. **Full-bleed background** — the page surface.
2. **Header block** — `max-w-4xl`, left-aligned.
3. **Title block** — `max-w-4xl` for the title, but the body column is narrower.
4. **Prose column** — `max-w-prose`, centered. The workhorse.
5. **Inline callout** — same width as prose. It belongs to the text.
6. **Wide figure / table** — `max-w-4xl`, centered, visually separated.
7. **Full-bleed band** — background changes, content stays in a container.
8. **Footer** — usually `max-w-6xl`; it's navigation, not prose.

## Tailwind in practice

A page whose three widths are visible in the markup:

```html
<!-- 1. Content-width header -->
<header class="mx-auto max-w-4xl px-6 pt-16">
  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Guide</p>
  <h1 class="mt-3 text-4xl font-semibold tracking-tight">Pricing work you've never done</h1>
</header>

<!-- 2. Prose-width body -->
<div class="mx-auto max-w-prose px-6 py-10">
  <p class="leading-[1.75] text-neutral-700">...</p>
</div>

<!-- 3. Full-bleed band, constrained content -->
<section class="bg-neutral-900">
  <div class="mx-auto max-w-4xl px-6 py-20 text-white">
    <h2 class="text-2xl font-semibold">Ready to quote with confidence?</h2>
  </div>
</section>
```

Notice: no width utility on the `<section>`, one container inside it. That's the
whole pattern.

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Body width | Full window (~180ch) | `max-w-prose` (65ch) |
| Container | `px-2` on everything | `mx-auto max-w-4xl px-6` |
| Widths on page | Five different max-widths | Three: prose, content, full-bleed |
| Breakout | Accidental, inconsistent | One wide table, deliberate |
| Section rhythm | `mt-1` between everything | `py-16` / `py-24` |
| Full-bleed band | Text touches the edges | Band full-bleed, content contained |
| Vertical order | `order-*` flips sections | DOM order matches visual order |

**The cost of refined:** a constrained column leaves visible empty margins on
ultra-wide screens. That's not wasted space — it's what keeps the text readable.
If it bothers you, fill the margins with a supporting element, not with more
text.

## Common mistakes

1. **Four or five different max-widths.** Pick three and reuse them.
2. **Padding on the full-bleed wrapper.** The band shrinks on wide screens.
3. **Text spanning the viewport.** The most common readability failure after
   low-contrast gray.
4. **Reordering visually with `order-*`.** Breaks keyboard order.
5. **Every section the same height and weight.** No rhythm, no emphasis.
6. **Nested containers.** `max-w-4xl` inside `max-w-6xl` inside `px-6` — now you
   have three competing widths and no idea which one wins.

## Exercise — 45 min

In the naive panel, a documentation page has no containment at all.

1. Mark up three widths: prose for body, content for the header/table, full-bleed
   for the dark band.
2. Add exactly **one** deliberate breakout (the comparison table) and leave
   everything else at prose width.
3. Answer in a comment: why does the table deserve to break out and the callout
   not?
4. Check at 320px, 768px, and 1440px. At 1440, no body line should exceed ~75ch.

## Self-check rubric

- [ ] Body text never exceeds ~75 characters per line at any viewport.
- [ ] The page has exactly three widths, and I can name them.
- [ ] Full-bleed sections have no horizontal padding of their own.
- [ ] DOM order matches visual order (tab through it).
- [ ] Section spacing is consistent and larger than internal spacing.

## Go deeper

- *Every Layout* — Heydon Pickering & Andy Bell. Read "The Center" and
  "The Sidebar"; they formalize the container pattern.
- *Refactoring UI* — Chapter 3, "Layout and spacing."
