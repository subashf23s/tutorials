# 03 · Scroll motion

Scroll-driven CSS turns the scroll position into a playhead. No observers, no
listeners, no JavaScript frames — just animation progress mapped to how far
the page or an element has travelled.

## Why this matters

Most “scroll animation” libraries are a workaround for missing CSS. In modern
browsers the platform can do the common cases directly: progress bars, reveals,
parallax, sticky stories, and scroll-linked colour. The result is lighter,
smoother, and works even if a script fails to load.

The trade-off is that you must design the **range**, not just the trigger.

## The principle

**A scroll animation is a mapping, not an event.** Decide where it starts and
where it ends, then let the scroll position interpolate. That single idea
removes the flicker and one-shot state machines of the old
“is this element visible?” approach.

Four rules:

1. **Finish reveals early.** `entry 0% → cover 28%` means the card is fully
   visible before it reaches the middle of the viewport. If it animates while
   you are trying to read it, it is too late.
2. **Nothing may be hidden without support.** The final state is the default;
   motion is added inside `@supports (animation-timeline: …)`.
3. **Keep parallax under 15%.** Decorative only. Text must not move
   independently of the page.
4. **Never hijack the scroll.** No `scroll-snap` on the whole document, no
   wheel interception, no scroll-jacked “sections”.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Reading progress | The bar at the top of the page; the “scrolling” chip after 260px. |
| 02 · Reveal on entry | Three cards finish at 28%, 34%, 40% of entry — a subtle stagger by range. |
| 03 · Parallax band | Art layer moves ±9% while the section crosses the viewport. |
| 04 · Sticky scrollytelling | Four steps beside a sticky panel; one named timeline drives the fill bar. |
| 05 · Snap gallery | Horizontal scroll with a progress bar outside the scroller. |
| 06 · Scroll-linked colour | A band moves lavender → lime → ink, with an opaque text card. |

## Anatomy

The document progress bar:

```css
.read-progress {
  transform-origin: 0 50%;
  animation: read-progress linear both;
  animation-timeline: scroll(root block);
}
@keyframes read-progress {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
```

A reveal on entry:

```css
.reveal {
  animation: reveal-in linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 28%;
}
@keyframes reveal-in {
  from { opacity: 0; transform: translateY(2rem); }
  to   { opacity: 1; transform: translateY(0); }
}
```

A named view timeline for a sticky story:

```css
.story {
  view-timeline: --story block;
  timeline-scope: --story;
}
.story-fill {
  transform-origin: 50% 0;
  animation: story-fill linear both;
  animation-timeline: --story;
  animation-range: cover 20% cover 80%;
}
```

A horizontal scroller with a progress bar outside it:

```css
.gallery-wrap { timeline-scope: --gallery; }
.gallery { scroll-timeline: --gallery inline; }
.gallery-progress {
  animation: grow-x linear both;
  animation-timeline: --gallery;
}
```

`timeline-scope` is the piece people miss. A named timeline is only visible to
descendants of the element that declares it — unless an ancestor widens the
scope. That lets the progress bar live outside the scroll container.

## Common mistakes

- **Revealing too late.** `animation-range: entry 60% cover 80%` means the
  content is still moving when the reader arrives.
- **Animating text position on scroll.** Parallax on body copy is a reading
  accessibility problem. Keep it to backgrounds and decorative art.
- **Hiding content until scroll.** `opacity: 0` as the default breaks without
  support, breaks in print, and breaks for search. Make the final state the
  default.
- **No reduced-motion path.** Scroll-linked motion can trigger vestibular
  symptoms. The lab's global rule in `src/input.css` disables it; production
  components should also remove transforms.
- **Scroll-jacking.** Full-page snap and wheel interception fight the user's
  input. Let the scrollbar behave normally.
- **Forgetting mobile.** A sticky panel next to four steps needs a different
  layout below 640px. Hiding the visual is often the right answer.

## Exercise — 60 min

Build a one-page case study with:

1. A reading progress bar.
2. Three sections that reveal on entry, finishing before they reach the
   middle of the viewport.
3. One parallax background band with an opaque text card.
4. One sticky “results” panel that stays put while three findings scroll past.
5. A horizontal image gallery with a scroll progress indicator.

Then open it in a browser without scroll-timeline support (or disable the
feature) and confirm the page is still complete and readable.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Range | Animates while reading | Finishes near middle | Finishes in first third of entry |
| Fallback | Content hidden | Readable but plain | Complete, final-state default |
| Parallax | On text | Decorative but strong | Decorative, under 15% |
| Sticky | Overlaps content | Works on desktop | Works or degrades on mobile |
| Progress | Wrong scale | Roughly correct | Matches the actual scroll range |
| Scroll feel | Hijacked or janky | Normal | Normal, smooth, no layout work |
| Restraint | Every section moves | Some sections | Movement only where it explains |

**12–14:** solid. **9–11:** fix the range or fallback. **Below 9:** strip it
back to progress + one reveal and rebuild.

## Go deeper

- Read the CSS Scroll-driven Animations spec for `animation-range` keywords
  (`entry`, `exit`, `cover`, `contain`).
- Chapter 16 of the UI/UX course uses scroll-linked motion for a dashboard
  story; compare the restraint.
- Try `animation-timeline: view()` on a heading and then on a whole section.
  Animating the container is usually calmer than animating the text.
