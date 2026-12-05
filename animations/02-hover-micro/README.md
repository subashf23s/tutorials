# 02 · Hover & micro-interactions

Micro-interactions answer one question: “did that work?” They are the smallest
unit of interface feedback, and the easiest place to over-animate.

## Why this matters

A button that does nothing on hover feels dead. A button that lifts, glows,
sweeps, rotates, and bounces feels like a toy. The difference is not taste —
it is a budget. Every control gets **one** motion that communicates its state,
plus a static state change (colour, border, icon) that survives without motion.

## The principle

**Feedback is fast, reversible, and secondary.** Under 300ms. Same path back
out. Never the only signal that something happened.

Hover is an enhancement, not a requirement:

- Touch devices have no hover. The default state must already be usable.
- Keyboard users get `:focus-visible`, not `:hover`.
- Every hover effect must have a pressed state, because that is the feedback
  that says the click registered.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Button feedback | Six patterns: fill sweep, shine, inner border, lift, arrow, press ripple. |
| 02 · Card lift | 8px lift, 1.07 image scale inside a clipping parent, caption shift. |
| 03 · Icon morphs | Menu ↔ close, play ↔ pause, heart save, checkbox draw. |
| 04 · Tooltip & switch | Tooltip on hover and focus-within; 300ms switch with an overshoot knob. |
| 05 · Link treatments | Underline sweep, highlighter, arrow nudge. |
| 06 · Image wipe & spotlight | `clip-path` reveal and a radial glow that asks for nothing. |

Tab through the icon row. The checkbox hack gives you keyboard activation for
free because the real control is still an `<input>`.

## Anatomy

A fill sweep is a background that grows in width:

```css
.b-sweep {
  background-image: linear-gradient(#5b3df5, #5b3df5);
  background-repeat: no-repeat;
  background-size: 0% 100%;
  transition: background-size .35s var(--ease-out-expo), color .25s ease;
}
.b-sweep:hover,
.b-sweep:focus-visible {
  background-size: 100% 100%;
  color: #fff;
}
```

The card lift keeps the image inside a clipping parent so the border never
moves:

```css
.hover-card { transition: transform .4s var(--ease-out-expo), box-shadow .4s ease; }
.hover-card:hover { transform: translateY(-8px); }
.hover-card .thumb { transition: transform .6s var(--ease-out-expo); }
.hover-card:hover .thumb { transform: scale(1.07); }
```

The icon morph is a hidden checkbox plus a sibling selector:

```html
<input type="checkbox" id="burger" class="sr-only" />
<label for="burger">…</label>
```

```css
#burger:checked ~ .burger-label .bar-1 { transform: translateY(7px) rotate(45deg); }
#burger:checked ~ .burger-label .bar-2 { opacity: 0; transform: scaleX(.4); }
#burger:checked ~ .burger-label .bar-3 { transform: translateY(-7px) rotate(-45deg); }
```

The tooltip uses `focus-within`, so it appears for keyboard users too:

```css
.tip { opacity: 0; transform: translateY(4px) scale(.97); }
.tip-wrap:hover .tip,
.tip-wrap:focus-within .tip { opacity: 1; transform: none; }
```

## Common mistakes

- **Stacking effects.** Lift + glow + sweep + arrow on one button is four
  competing signals. Pick the one that matches the action.
- **Animating layout.** A button that grows in width or moves its neighbours
  causes reflow. Animate transform and shadow instead.
- **Hover-only information.** A tooltip that only appears on hover is
  unavailable on touch. Use `focus-within` and consider a tap-to-open
  alternative.
- **No pressed state.** Users need proof the click registered. Add
  `:active { transform: scale(.97) }` or a ripple.
- **Transitioning `all`.** It silently animates properties you did not intend,
  including layout. List the properties explicitly.
- **Removing the focus ring.** Keep a visible `:focus-visible` outline even if
  you restyle it.

## Exercise — 45 min

Take one real component — a pricing card, a save button, or a nav item — and
give it exactly three states: default, hover/focus, active. Requirements:

1. One motion per state. No stacking.
2. The hover and focus states are visually equivalent.
3. The active state is faster than the hover state.
4. The component still reads correctly with all transitions removed.
5. Test with a keyboard only, then with a touch emulator.

Then build one icon morph with the checkbox hack. Do not use JavaScript.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Speed | > 400ms | 200–400ms | 100–250ms |
| Restraint | 3+ effects | 2 effects | One clear motion |
| States | Hover only | Hover + active | Hover, focus-visible, active, disabled |
| Keyboard | Unreachable | Focusable but no feedback | Same feedback as hover |
| Layout | Reflows on hover | Mostly transform | Transform/opacity only |
| Clarity | Decorative | Some signal | State is obvious without motion |
| Removal | Broken without motion | Readable | Fully usable |

**12–14:** done. **9–11:** fix the missing state. **Below 9:** rebuild around
one motion.

## Go deeper

- Chapter 09 of the UI/UX course covers button anatomy and states in more
  depth.
- Try the same card with a 150ms and a 600ms lift. The 600ms version feels
  luxurious on a demo and sluggish in a list.
- Read about the `:active` pseudo-class on touch: it fires on tap-down, which
  is why press feedback should be immediate.
