# 01 · Vocabulary

> You cannot fix what you cannot name.

## Why this matters

Ask ten developers to improve a bad landing page and you'll get ten different
redesigns. Ask them *why* it's bad and most will say "it feels off" — then reach
for a gradient, a shadow, and `font-bold`.

That's not a taste problem. It's a vocabulary problem. Once you can say
"hierarchy is flat and proximity is doing no work," the fix becomes obvious and
arguable. This chapter gives you the five levers you'll use in every chapter
that follows.

## The five levers

| Lever | The question it answers | Failure symptom |
| --- | --- | --- |
| **Hierarchy** | What do I see first, second, third? | Everything shouts at the same volume |
| **Contrast** | What is different, and does the difference *mean* something? | Gray-on-white body text; color used as decoration |
| **Alignment** | Do elements share edges and an implied grid? | Ragged left edges; nothing lines up |
| **Proximity** | What belongs together? | Equal gaps everywhere, so nothing groups |
| **Balance** | Is visual weight distributed, or does one corner sink? | Heavy left column, empty right; centered everything |

### Hierarchy

Hierarchy is the order in which the eye visits elements. You control it with
**size, weight, color, and space** — in roughly that order of strength. A page
with no hierarchy makes the reader do the ranking work, and readers don't.

The test: squint until the text blurs. You should still see a clear ranking of
shapes. If it turns into an even gray rectangle, you have no hierarchy.

### Contrast

Contrast is any perceivable difference: dark vs light, large vs small, dense vs
sparse, saturated vs muted. The trap is using contrast *everywhere*, which
cancels it out. Contrast is a budget. Spend it on the one thing that matters.

Note that contrast is also an accessibility requirement — see chapter 04 for the
numbers, and chapter 21 for the rest.

### Alignment

Shared edges create invisible structure. A single strong left edge does more for
perceived quality than any shadow. When elements are "almost" aligned — 2px off,
or centered in a left-aligned column — the eye registers it as sloppy without
being able to name it.

Pick edges deliberately: one left edge for text, one right edge for actions. If
something breaks the grid, break it *obviously*, not by accident.

### Proximity

Things that are close together are read as a group. This is why whitespace is a
grouping tool that costs nothing and can't be misread (unlike a border, which
adds visual noise).

The most common bug: a label sits equidistant between two fields, so it's
ambiguous which field it belongs to. Fix it by moving the label, not by adding a
box.

### Balance

Balance is the distribution of visual weight. A page can be asymmetric and still
balanced — a large image on the left balanced by dense text on the right. What
looks wrong is *accidental* imbalance: a wide empty column, or a footer that
weighs more than the header.

Symmetric centering is the safe default, which is exactly why it's the least
interesting one. It also destroys the scan path for long text.

## Anatomy of a hero

Read the refined demo and count the decisions. Every one of them is a lever:

1. **Eyebrow** — small, uppercase, letterspaced, accent-colored. Establishes
   category before the headline.
2. **Headline** — largest, tightest tracking, darkest color. One job: state the
   promise.
3. **Subhead** — large enough to read comfortably, muted color, one sentence.
   It supports, it doesn't compete.
4. **Primary action** — solid, high contrast, one per screen.
5. **Secondary action** — outlined or text-only. Visually subordinate.
6. **Proof line** — small, low contrast, removes a reason to hesitate.
7. **Container** — capped at a comfortable measure (~`max-w-2xl`), left-aligned.
8. **Vertical rhythm** — spacing grows as importance grows; the gap between
   headline and subhead is smaller than the gap before the actions.

## Tailwind in practice

Hierarchy comes from combining utilities, not from one "make it big" class:

```html
<!-- Eyebrow: small, spaced, colored -->
<p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
  Freelance finance, simplified
</p>

<!-- Headline: big + tight + dark -->
<h1 class="mt-4 text-4xl font-semibold tracking-tight text-neutral-900 sm:text-6xl">
  Know exactly what you earned this month.
</h1>

<!-- Subhead: large but muted, capped measure -->
<p class="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600">
  Ledgerly turns scattered invoices into one clear number.
</p>
```

Two actions, one obvious winner:

```html
<div class="mt-10 flex flex-col gap-3 sm:flex-row">
  <a class="rounded-lg bg-neutral-900 px-6 py-3 text-center text-sm font-semibold text-white">
    Start free
  </a>
  <a class="rounded-lg border border-neutral-300 px-6 py-3 text-center text-sm font-semibold text-neutral-700">
    See how it works
  </a>
</div>
```

If both buttons look equally important, neither is.

## Naive vs refined

| Lever | Naive | Refined |
| --- | --- | --- |
| Hierarchy | Headline and body are within one size step | Headline is ~4× body, with weight and color support |
| Contrast | Gradient background, three colored buttons | Neutral canvas, one dark primary, one outline |
| Alignment | Everything centered | One left edge for text, one row for actions |
| Proximity | One `gap-2` between every element | Space scales with importance; subhead is tight to headline |
| Balance | Three equal-weight CTAs spread wide | One anchored block, generous negative space |

**The cost of refined:** you have to make decisions. One primary action means
saying no to the other two. A left edge means committing to a reading direction.
That is the actual work of design — the CSS is the easy part.

## Common mistakes

1. **Everything is bold.** Emphasis is relative. If all of it is bold, none of
   it is.
2. **Three primary buttons.** "Get started," "Learn more," and "Pricing" cannot
   all be the most important thing.
3. **Centered body copy.** Centering breaks the return sweep for anything longer
   than two lines. Center headlines; left-align paragraphs.
4. **Decoration as hierarchy.** A gradient doesn't tell the eye where to go. It
   just adds noise.
5. **Vague link text.** "Learn more" about what? The label should survive being
   read out of context.

## Exercise — 45 min

**Part A: critique (20 min).** Open three sites you actually use. For each, fill
in one line per lever:

```
Site:            ______________________
Hierarchy:       first = ______, second = ______, third = ______
Contrast:        strongest contrast is used on ______ (good/bad why)
Alignment:       shared edges are ______
Proximity:       ______ is grouped with ______ (correct?)
Balance:         weight sits ______
One fix:         pull lever ______ → change ______
```

**Part B: rebuild (25 min).** In `index.html`, the naive panel is intentionally
bad. Fix it in place — but make **exactly three changes**, and keep a comment
above each one naming the lever it pulls:

```html
<!-- hierarchy: headline was one step from body; now 3 steps + weight -->
```

Three targeted fixes beat a rewrite. If you get to five, you're guessing.

## Self-check rubric

Answer yes/no *before* looking at the refined panel again.

- [ ] Can I name the first, second, and third thing the eye hits in my version?
- [ ] Is there exactly one visually dominant action?
- [ ] Do all body text blocks share a left edge?
- [ ] Is the gap between related elements smaller than the gap between groups?
- [ ] Does the layout still read at 320px wide?

Four or fewer: redo Part A on your own rebuild.

## Go deeper

- *Refactoring UI* — Wathan & Schoger. Chapters 1–3 cover hierarchy, spacing, and
  contrast better than most design degrees.
- *Laws of UX* — Jon Yablonski. Read the entries on Hick's Law and the Gestalt
  principles of proximity and similarity.
