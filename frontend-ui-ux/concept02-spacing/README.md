# 02 · Spacing

> Spacing is the cheapest quality signal you have.

## Why this matters

You can ship a page with mediocre colors and average type and it will still feel
"designed" — as long as the spacing is consistent. The reverse is not true: a
page with a great palette and beautiful typography will feel amateur the moment
its gaps are 13px, 7px, 21px, and 5px.

Spacing is also **grouping**. Before you reach for a border, a card, or a divider,
ask whether whitespace can do the job. It usually can, and it's quieter.

## The principle

**Use a scale, not vibes.**

Pick a base unit — 4px or 8px — and take every gap, pad, and margin from a short
list of multiples. Tailwind's default spacing scale is already a 4px system:
`p-1` is 4px, `p-2` is 8px, `p-4` is 16px.

The scale you're allowed to use in this course:

| Class | px | Typical use |
| --- | --- | --- |
| `1` | 4 | Icon-to-label nudges, tight badge padding |
| `2` | 8 | Label to input, tight inline gaps |
| `3` | 12 | List item gaps |
| `4` | 16 | Card padding on mobile, paragraph gaps |
| `6` | 24 | Card padding on desktop, grid gaps |
| `8` | 32 | Heading to body, card internal sections |
| `12` | 48 | Between subsections |
| `16` | 64 | Section padding on mobile |
| `24` | 96 | Section padding on desktop |

**Not on the list:** `5`, `7`, `9`, `11`, `13`. They exist in Tailwind, and that's
the trap. Every extra value weakens the rhythm.

### Spacing encodes relationship

The distance between two elements is a claim about how related they are.

```
HEADING
  ↕ small          ← belongs to the heading
  Subheading
     ↕ large       ← new group
     Body
        ↕ small
        Body
```

If the gap above a subheading equals the gap below it, the subheading floats
between two groups. Move it. Don't box it.

### Padding vs margin

- **Padding** is inside the element's boundary. It's part of the component and
  scales with it (a card's `p-6`).
- **Margin** is outside. It describes a relationship to siblings — and it's the
  part you should minimize.

Prefer `gap` on a flex/grid parent over margins on children. `gap` has no margin
collapse, no `:last-child` exceptions, and no asymmetric-gap bugs.

### Density is a dial, not a scale

Compact and comfortable layouts use the *same* scale — compact just stops one or
two steps lower. Dashboards and tables run tighter (`p-3`, `gap-2`); marketing
pages run looser (`p-8`, `gap-6`). Don't invent new values to change density;
reuse the scale at a different index.

## Anatomy of a pricing card

1. **Outer padding** — `p-6 sm:p-8`. One value for all four sides on mobile; more
   on desktop.
2. **Internal stack** — `space-y-*` or flex column with `gap-*`, never ad-hoc
   margins.
3. **Title → price** — tight (`mt-2`). They're the same idea.
4. **Price → description** — medium (`mt-2` to `mt-3`). New information.
5. **Description → feature list** — large (`mt-6` to `mt-8`). New section.
6. **Feature list items** — small, equal (`space-y-3`).
7. **CTA** — pinned to the bottom with `mt-auto`, so buttons align across cards
   with different list lengths.
8. **Card gap** — one value for the grid (`gap-6`).
9. **Section padding** — larger than everything inside (`py-16 sm:py-24`).

That last rule matters: **containers must be spaced more generously than their
contents**, or the cards bleed into the page.

## Tailwind in practice

A vertical rhythm using five steps, not fifteen:

```html
<section class="px-6 py-16 sm:py-24">
  <div class="mx-auto max-w-2xl text-center">
    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
      Pricing
    </p>
    <h2 class="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
      One price. No surprises.
    </h2>
    <p class="mt-4 text-lg text-neutral-600">
      Every plan includes invoices, receipts, and tax estimates.
    </p>
  </div>
</section>
```

Equal spacing inside the card, with the CTA pushed down:

```html
<article class="flex flex-col rounded-2xl border border-neutral-200 p-6 sm:p-8">
  <h3 class="text-sm font-semibold">Studio</h3>
  <p class="mt-2 text-4xl font-semibold tracking-tight">$19<span class="text-base font-normal text-neutral-500">/mo</span></p>
  <p class="mt-2 text-sm text-neutral-600">For solo freelancers.</p>

  <ul class="mt-8 space-y-3 text-sm text-neutral-600">
    <li>Unlimited invoices</li>
    <li>Tax estimates</li>
  </ul>

  <!-- mt-auto pins the action to the bottom regardless of list length -->
  <button class="mt-auto pt-8 text-sm font-semibold">Choose Studio</button>
</article>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Card padding | `p-2` | `p-6 sm:p-8` |
| Card gap | `gap-1` | `gap-6` |
| Internal margins | `mt-1`, `mt-3`, `mt-5` mixed | One rhythm: `mt-2`, `mt-8` |
| Grouping | Borders around every element | Whitespace does the grouping |
| CTA alignment | Buttons sit at random heights | `mt-auto` aligns all three |
| Highlight | Red border + yellow fill on one card | `ring-2 ring-neutral-900` + badge |
| Section padding | `p-2` | `py-16 sm:py-24` |

**The cost of refined:** consistent spacing means some elements get *more* space
than they "need" on a small screen, and the page gets taller. That's a real
tradeoff — density is a product decision. On a dashboard you'd choose the
compact end of the same scale, not a different scale.

## Common mistakes

1. **Equal gaps everywhere.** If every gap is `gap-3`, proximity stops encoding
   anything.
2. **Mixing scales.** `mt-5` between two `mt-4`s is invisible individually and
   obvious collectively.
3. **Under-padding interactive elements.** A button needs ≥44×44px of hit area
   on touch, even if it looks small.
4. **Borders replacing space.** A border between two related things says "these
   are separate." If they're related, use space.
5. **Section padding smaller than card padding.** The page looks like content
   spilling out of a box.

## Exercise — 45 min

In `index.html`, the naive pricing grid uses nine different spacing values on
purpose. Rebuild it with **only the scale above**:

1. List every spacing utility in the naive panel (padding, margin, gap).
2. Reduce that list to **at most six distinct values**.
3. Replace the yellow/red "highlight" with something that works at the system
   level.
4. Align the three CTAs without hardcoding different `mt-*` values per card.

Write your final value list at the top of the file as a comment. If it has more
than six entries, keep cutting.

## Self-check rubric

- [ ] Can I name the six spacing values I used, in px?
- [ ] Do all three cards have identical internal rhythm?
- [ ] Are the CTAs aligned without per-card overrides?
- [ ] Is the gap between cards larger than the gap inside a card?
- [ ] Does the layout survive 320px without any element touching the edge?

## Go deeper

- *Refactoring UI* — Chapter 4, "Establish a spacing and sizing system."
- Tailwind docs → Spacing. Read the default scale's derivation, then never think
  about `5` again.
