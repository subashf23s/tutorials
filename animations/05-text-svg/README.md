# 05 · Text & SVG motion

Text motion controls reading order. SVG motion explains a state change. Both
are easy to overdo, and both have an accessibility cost if you split text into
pieces carelessly.

## Why this matters

A headline that assembles itself is one of the most copied landing-page
effects — and one of the most frequently broken. Screen readers may announce
one letter at a time, the text may not be selectable, and the layout may jump
as widths change. Doing it well means keeping the text as text and animating
only its presentation.

SVG has its own version of the same problem: a drawing animation looks
impressive but often replaces a message that should be readable immediately.
Use it when the drawing **is** the state (progress, success, loading), not when
it is decoration pretending to be content.

## The principle

**Animate the wrapper, not the words.** The full sentence exists once in the
accessibility tree. Visual spans are hidden from assistive tech or duplicated
as a single `sr-only` string.

**Stagger 30–60ms per unit.** Lines, words, or letters — pick one unit and
keep it consistent. Under 25ms reads as a block; over 80ms reads as broken.

**SVG: normalise with `pathLength="1"`.** One keyframe then draws any path.
Progress rings use the same trick with `dashoffset = 100 - percent`.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Line and word reveals | Masked lines rise from behind a clipping box; words stagger at 45ms. |
| 02 · Typewriter | `steps(28, end)`, a blinking caret, and a single accessible sentence. |
| 03 · Shimmer and wave | Gradient clipped to text; per-letter hover wave with 45ms delays. |
| 04 · Marquee | Duplicated list translating exactly -50%, paused on hover, hidden from AT. |
| 05 · SVG drawing | Logo draw-on-hover, progress ring, spinner, equaliser. |
| 06 · CSS counter | `@property` integer + `counter-reset`; zero JavaScript. |
| 07 · Scroll highlight | A marker-style highlight that grows with the view timeline. |

## Anatomy

Masked lines need an outer clip and an inner translate:

```html
<span class="mask-line"><span>Words rise from</span></span>
```

```css
.mask-line { display: block; overflow: hidden; }
.mask-line > span {
  display: inline-block;
  animation: rise-mask .95s var(--ease-out-expo) both;
}
.mask-line:nth-child(2) > span { animation-delay: .25s; }
```

Word stagger uses a custom property for the index:

```html
<span class="word" style="--i: 0">Good</span>
<span class="word" style="--i: 1">motion</span>
```

```css
.word {
  display: inline-block;
  animation: word-in .6s var(--ease-out-expo) both;
  animation-delay: calc(var(--i) * 45ms + 150ms);
}
```

The typewriter is a width animation in character units, with the full string
kept once for assistive tech:

```html
<span class="sr-only">Motion is a design decision.</span>
<span class="typewriter" aria-hidden="true">Motion is a design decision.</span>
```

```css
.typewriter {
  width: 28ch;
  overflow: hidden;
  white-space: nowrap;
  border-right: 2px solid currentColor;
  animation:
    typing 2.4s steps(28, end) .3s both,
    caret .7s step-end infinite;
}
@keyframes typing {
  from { width: 0; }
  to   { width: 28ch; }
}
@keyframes caret { 50% { border-color: transparent; } }
```

The base width is the final width, not 0. If animations are disabled or fail,
the sentence is still visible; the animation starts from 0 with `both`.

A marquee loops seamlessly by duplicating the content and translating half the
track:

```css
.marquee-track {
  display: flex;
  width: max-content;
  animation: marquee 24s linear infinite;
}
.marquee:hover .marquee-track { animation-play-state: paused; }
```

SVG line drawing:

```html
<path pathLength="1" class="draw-path" d="…" />
```

```css
.draw-path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.6s var(--ease-out-expo) both;
}
@keyframes draw { to { stroke-dashoffset: 0; } }
```

An animated counter:

```css
@property --count {
  syntax: "<integer>";
  inherits: false;
  initial-value: 0;
}
.counter {
  --count: 12840;
  counter-reset: count var(--count);
  animation: count-up 1.8s var(--ease-out-expo) both;
}
.counter::after { content: counter(count); }
@keyframes count-up {
  from { --count: 0; }
  to   { --count: 12840; }
}
```

The base value is the real number. If the animation never runs, the page shows
12,840 rather than a zero that looks like a bug.

## Common mistakes

- **Splitting text into 40 spans without `aria-hidden`.** Screen readers may
  announce each letter. Keep one accessible string.
- **Using `width` for the typewriter on a proportional font.** `ch` only lines
  up with monospace. Use a mono stack or a clip reveal instead.
- **A marquee that never stops.** It is unreadable for some users and
  distracting for everyone. Pause on hover, and disable it under reduced
  motion.
- **Gradient text with no fallback colour.** In forced-colours mode the text
  can disappear. Test with `forced-colors: active`.
- **Animating a counter as the only feedback.** The number is not announced
  when it changes. Provide a static accessible value.
- **A drawing animation longer than the read.** Two seconds of line drawing
  before the checkmark resolves is two seconds of doubt.
- **Staggering every word on a long paragraph.** Stagger the headline. Let the
  body copy be body copy.

## Exercise — 45 min

Build a “year in review” section with:

1. One masked headline and one word-staggered subhead.
2. A typewriter line with an accessible full-text equivalent.
3. An SVG progress ring at a real percentage.
4. A counter that animates to a real number and has an accessible label.
5. One marquee or shimmer effect that pauses or disables appropriately.

Then run it through a screen reader (or the accessibility tree in DevTools)
and confirm each piece of text is announced exactly once.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Accessibility | Text split, announced per letter | Mostly readable | One accessible string per idea |
| Stagger | > 80ms or none | 50–80ms | 30–60ms, consistent |
| Typewriter | Proportional width or clipped text | Works but fragile | Monospace or clip, accessible original |
| SVG | Decorative draw only | Draws a state | Draws the actual state, fast |
| Counter | Visual only | Final value visible | Final value accessible and formatted |
| Marquee | Unstoppable | Pauses | Pauses and respects reduced motion |
| Restraint | Everything moves | Headline only | Motion follows reading order |

**12–14:** ship. **9–11:** fix accessibility first. **Below 9:** remove the
letter-level effects and rebuild with line-level motion.

## Go deeper

- Read about `prefers-reduced-motion` and `forced-colors` together — the
  combination is where gradient text usually fails.
- Chapter 03 of the UI/UX course covers type hierarchy; motion should reinforce
  that hierarchy, not replace it.
- Try replacing the typewriter with a clip-path reveal. It is often calmer and
  does not depend on font metrics.
