# 17 · Motion

> Every animation should answer one question: what just changed?

## Why this matters

Motion is the cheapest way to make an interface feel alive — and the fastest way
to make it feel cheap. A 900ms hover scale on every card, a bouncing icon that
never stops, a bottom sheet that takes a full second to arrive: these don't read
as polish. They read as lag.

Good motion is mostly invisible. It explains a state change, preserves spatial
continuity when something moves, or confirms that the system heard the user. It
is measured in milliseconds and it stops.

Bad motion is decoration with a performance cost. It delays the user, fights the
scroll, ignores accessibility settings, and draws attention to itself instead of
the task.

## The principle

**Animate cause and effect, not everything. Keep it short, make it interruptible,
and honor reduced-motion.**

### Four legitimate jobs

| Job | Example | Typical duration |
| --- | --- | --- |
| **Feedback** | Button press, checkbox, toggle | 100–150ms |
| **Continuity** | Row expands into a detail view | 200–250ms |
| **Enter / exit** | Toast, dialog, drawer, new list item | 150–250ms |
| **Attention** | Error shake, success pulse | 150–300ms, once |

If an animation doesn't fit one of these, delete it.

### Duration and easing

| Range | Use | Easing |
| --- | --- | --- |
| 80–120ms | Press, hover, color change | `ease-out` |
| 150–200ms | Small enter/exit, check, tooltip | `ease-out` |
| 200–250ms | Dialog, drawer, sheet | `cubic-bezier(0.16, 1, 0.3, 1)` |
| 250–400ms | Full-screen transition, shared element | `ease-in-out` |
| 400ms+ | Storytelling only — never for a control | — |

**Enter with ease-out** (fast start, gentle stop). **Exit with ease-in** (gentle
start, fast departure). **Loops and progress use linear.** Springs are for direct
manipulation — drag, swipe, reorder — not for menus.

### Distance

Small. A list item rises 8px, not 80. A dialog scales from 0.96, not 0.5. A toast
slides 16px. The bigger the travel, the more the interface feels slow, even at
the same duration.

### Reduced motion

`prefers-reduced-motion: reduce` is not “no feedback.” It means **replace large
movement with a fade or an instant state change**, while keeping the information:

```html
<li class="motion-safe:animate-rise">…</li>
<div class="transition-colors motion-reduce:transition-none">…</div>
```

Test it. On Linux, `gsettings set org.gnome.desktop.interface enable-animations
false`, or use DevTools → Rendering → Emulate CSS `prefers-reduced-motion`.

### Performance

Only animate **`transform`** and **`opacity`**. They can run on the compositor.
Animating `width`, `height`, `top`, `left`, `margin`, or `box-shadow` forces
layout or paint on every frame.

- Don't animate twenty properties because it's easy. Animate one.
- `will-change` is a last resort, not a default.
- Never block input while an animation plays.
- Keep interactions under 100ms to feel instant; everything above 200ms needs a
  reason.

### Choreography

- **Stagger** list entrances by 20–40ms, and stop after ~5 items.
- **Don't animate on scroll** unless the scroll *is* the interaction.
- **Interruptible** beats pretty: a new navigation should cancel the old
  animation immediately.

## Anatomy of a motion decision

1. **Trigger** — what user action or state change starts it?
2. **Purpose** — feedback, continuity, enter/exit, or attention?
3. **Property** — transform/opacity only.
4. **Duration** — from the ladder, not from taste.
5. **Easing** — out for enter, in for exit, linear for loops.
6. **Distance** — small enough to read as responsiveness.
7. **Reduced-motion branch** — fade or instant.
8. **Cancellation** — what happens if the user acts mid-animation?

## Tailwind in practice

Tokens keep durations consistent:

```css
@theme {
  --animate-rise: rise 200ms cubic-bezier(0.16, 1, 0.3, 1) both;
  --animate-fade: fade 150ms ease-out both;
  --animate-sheet: sheet 220ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
```

```html
<!-- enter: small rise + fade, skipped for reduced motion -->
<li class="motion-safe:animate-rise rounded-lg border border-border bg-surface p-3">
  New task
</li>

<!-- press feedback: fast, transform only -->
<button class="transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none">
  Add task
</button>

<!-- state change: color, no movement -->
<input class="size-5 appearance-none rounded-full border border-border-strong
              transition-colors duration-150 checked:border-success checked:bg-success" />
```

The reduced-motion fallback for a custom animation can also zero it out:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Use the utility approach first. A global reset is a blunt instrument for pages
with motion that carries meaning (a progress bar, for example).

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Duration | 700–1000ms | 100–220ms |
| Scope | Everything moves | Only state changes |
| Easing | Default `ease` | Enter out, exit in |
| Loops | Three infinite animations | None unless conveying status |
| Hover | Scale + rotate + color | Color or 2% scale |
| Enter | Banner slams in | 8px rise + fade, once |
| Reduced motion | Ignored | Fade or instant |
| Layout | Animates height/margin | Transform/opacity only |

**The cost of refined:** motion becomes a design decision that needs a spec, and
every animated component needs a reduced-motion branch. That's a few lines of
CSS for an interface that stops feeling like it's fighting you.

## Common mistakes

1. **Long durations.** 600ms+ on a control reads as lag, not elegance.
2. **Bounce on everything.** Playful once; exhausting at scale.
3. **Infinite loops.** They steal attention from the task.
4. **Animating layout properties.** Jank on low-end devices.
5. **Hover-only motion that shifts layout.** The page twitches as you move.
6. **Ignoring reduced motion.** A vestibular-trigger bug and an accessibility
   failure.
7. **Motion as the only signal.** State must also change visually/textually.
8. **Blocking input during animation.** Never make the user wait for decoration.
9. **Animating on every keystroke.** Validation flicker is worse than no motion.
10. **Scroll-jacking.** The scrollbar is not yours.

## Exercise — 45 min

1. In the naive phone, list every animation and label its purpose. Most will be
   “none” — that's the point.
2. Delete everything that isn't feedback, continuity, enter/exit, or attention.
3. Rebuild the task list with three durations: 150ms for checks, 200ms for new
   rows, 220ms for the completion banner.
4. Add `motion-safe` guards and a real `prefers-reduced-motion` branch. Verify
   the state is still clear with motion off.
5. Throttle the CPU to 4× in DevTools and confirm the animation still holds
   ~60fps (transform/opacity only).

## Self-check rubric

- [ ] Every animation has a named purpose.
- [ ] Nothing interactive exceeds ~250ms.
- [ ] Only transform and opacity animate.
- [ ] Enter uses ease-out; exit uses ease-in.
- [ ] No infinite animation competes with the task.
- [ ] Reduced motion keeps the state change, minus the movement.
- [ ] Interaction is never blocked by an animation.

## Go deeper

- Material Design — “Motion: Duration & easing” and “Choreography.”
- Apple Human Interface Guidelines — Motion.
- Val Head — *Designing Interface Animation*.
- web.dev — “prefers-reduced-motion” and high-performance animations.
