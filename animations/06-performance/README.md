# 06 · Animation performance

Every frame has a budget. On a 60Hz screen it is about 16.7ms; on a 120Hz
phone it is 8.3ms. Most animation problems are not “the browser is slow” —
they are “this property forced layout and paint on every frame”.

## Why this matters

Motion is judged on the cheapest device your users own, not the laptop on your
desk. A card that lifts smoothly in isolation can stutter when forty of them
are on screen, when a backdrop blur sits behind it, or when the CPU is
throttled. The goal is not to memorise a list of “fast properties” — it is to
know which stage of the pipeline you are triggering, and to measure.

## The principle

**The rendering pipeline runs in order: style → layout → paint → composite.**
The earlier a property enters the pipeline, the more work it causes.

- `transform` and `opacity` can be handled by the compositor. They skip style,
  layout, and paint for the animated element.
- `box-shadow`, `background-color`, `filter`, and `clip-path` usually require
  paint.
- `width`, `height`, `top`, `left`, `margin`, and `padding` require layout,
  which can cascade to siblings and ancestors.
- `backdrop-filter` re-samples everything behind the element — expensive on
  large surfaces.

**Measure before you optimise.** Record a profile, enable paint flashing,
check the Layers panel, throttle the CPU, then change one thing.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Transform vs left | Two dots, same distance. The `left` row gets a paint/layout flash. |
| 02 · Paint vs composite | Blurred box-shadow pulse vs a scaled, faded ring. |
| 03 · will-change | Toggle the hint on three hover cards; watch the “layer” badge. |
| 04 · content-visibility | A scrollable list with containment toggled on and off. |
| 05 · Reduced motion | Identical components with and without the media-query overrides. |
| 06 · 16.7ms budget | A healthy frame and an over-budget frame, with a playhead at the deadline. |
| 07 · Property cost table | What each common property triggers. |
| 08 · Debug workflow | Five steps from profile to fix. |

## Anatomy

Transform instead of left:

```css
/* causes layout + paint every frame */
@keyframes move-left {
  from { left: .5rem; }
  to   { left: 20rem; }
}

/* compositor only */
@keyframes move-transform {
  from { transform: translateX(0); }
  to   { transform: translateX(20rem); }
}
```

Paint vs composite for a glow:

```css
/* repaints the card as the blur radius changes */
@keyframes pulse-shadow {
  from { box-shadow: 0 2px 4px rgb(20 19 15 / .15); }
  to   { box-shadow: 0 24px 48px rgb(20 19 15 / .4); }
}

/* scales and fades a pseudo-element — composited */
.pulse-ring::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 0 0 2px #5b3df5;
  opacity: 0;
  animation: pulse-ring 2s ease-in-out infinite alternate;
}
```

`will-change` is a lifecycle hint, not a permanent setting:

```css
.card { transition: transform .3s var(--ease-out-expo); }
.card:hover { transform: translateY(-6px); }

/* only while the interaction is likely */
.card.is-interactive { will-change: transform; }
```

Skip off-screen work with intrinsic sizing so scrollbars do not jump:

```css
.cv-row {
  content-visibility: auto;
  contain-intrinsic-size: auto 4.25rem;
}
```

The reduced-motion path this lab ships globally:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-delay: 0ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0ms !important;
    scroll-behavior: auto !important;
  }
}
```

That rule is a blunt instrument. Better components also remove transforms,
disable marquees, and replace movement with a static state change.

**Zero the delay too.** Entrances commonly use `animation-fill-mode: both`, so
a delayed animation holds its invisible from-state until the delay expires.
Without `animation-delay: 0ms`, reduced-motion users see a blank hero for
500ms, then everything appears at once. The delay reset is the difference
between “works on my machine” and actually working for the user who asked for
less motion.

## Common mistakes

- **`will-change` on everything.** Every promoted layer costs memory. Too many
  layers can make scrolling worse, not better.
- **Animating blur radius, `backdrop-filter`, or large shadows.** These are
  paint-heavy and get worse with area.
- **Assuming a fast laptop is representative.** Throttle to 4× CPU and test a
  mid-range phone.
- **Optimising without a profile.** “It feels janky” is not a measurement.
  Find the long frame and the stage that caused it.
- **Reduced motion as a checkbox at the end.** It changes layout and content
  decisions; design it alongside the animation.
- **One giant animation loop.** Forty independent infinite animations keep the
  compositor busy even when nothing is visible. Pause off-screen work.
- **Using `content-visibility` on the hero or on content that must be
  measured.** It is for long, below-the-fold sections.

## Exercise — 60 min

Take the hero from chapter 01 and make it measurably cheaper:

1. Record a performance profile at 4× CPU throttle. Save a screenshot of the
   flame chart before your changes.
2. Replace every layout-animated property with a transform equivalent.
3. Replace one shadow/glow animation with a scaled, faded pseudo-element.
4. Add `content-visibility: auto` to a long section below the fold, with an
   intrinsic size.
5. Add a reduced-motion variant that removes movement but keeps every state
   visible.
6. Record again and compare. Write down the before/after frame times.

The deliverable is not a prettier page. It is a number and a diff.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Pipeline | Animates layout properties | Mixes layout and transform | Transform/opacity by default |
| Measurement | No profile | Eyeballed | Before/after profile at 4× CPU |
| will-change | Everywhere | Some static use | Scoped to interactions, documented |
| Paint cost | Large animated blur | Small painted areas | Composited replacements |
| Off-screen | All rows render | Some containment | `content-visibility` with intrinsic size |
| Reduced motion | Missing | Global duration override | Movement removed, state preserved |
| Documentation | None | Comments | Numbers and trade-offs recorded |

**12–14:** production-ready. **9–11:** measure the remaining long frames.
**Below 9:** revert to static states and rebuild one animation at a time.

## Go deeper

- Chrome DevTools: Performance panel, Rendering drawer (paint flashing, layer
  borders, FPS meter), and the Layers panel.
- Read the CSS Containment and `content-visibility` specs for the difference
  between `contain: paint` and `content-visibility: auto`.
- Revisit chapter 17 of the UI/UX course for motion tokens; duration and easing
  choices are part of the performance budget, not separate from it.
- Test on a real low-end Android device if you can. Emulation gets you close;
  real hardware tells the truth.
