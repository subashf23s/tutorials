# 01 · Hero & landing motion

A hero is a sequence, not a picture. This chapter builds entrances that guide
the eye from promise → proof → action, then extends the same rhythm across a
whole landing page.

## Why this matters

Open most landing pages and everything fades in at once. The result is a wall
of content that arrives before the reader knows where to look. Staging is the
cheapest hierarchy tool you have: no extra colour, no extra border, no extra
copy — just an order.

## The principle

**Motion creates a reading order.** The eyebrow lands first, the headline
second, the supporting copy third, the primary action last. Each step starts
60–100ms after the previous one and finishes quickly. The page feels composed
because the sequence matches the intended scan path.

Two supporting rules:

1. **Mask before fade.** Text rising from behind a line reads as deliberate.
   Text fading from 0 opacity reads as slow.
2. **Ambient motion must be ignorable.** Background loops run for 16–24 seconds
   at low contrast. If a decoration competes with the headline, it is not
   ambient — it is noise.

## What's in the demo

| Demo | Watch for |
| --- | --- |
| 01 · Staged hero entrance | Nav → eyebrow → three headline lines → copy → CTA. The delay ladder is printed under the hero. |
| 02 · Ambient background | A slow ring, two drifting blobs, shimmering text, floating badges. Nothing asks for a click. |
| 03 · CTA states | Primary lift + arrow slide, underline sweep on a text link, ghost and quiet buttons. |
| 04 · Full landing flow | Hero → feature cards that reveal on entry → stats band → closing CTA. |

Hover the CTAs, then tab to them. The focus states use the same geometry so
keyboard users see the same affordances.

## Anatomy

The entrance is a delay ladder. Every element uses the same easing, and only
the delay changes:

```css
.hero-eyebrow { animation: fade-in .7s ease .1s both; }
.hero-line > span { animation: rise-mask .9s var(--ease-out-expo) both; }
.hero-line:nth-child(1) > span { animation-delay: .16s; }
.hero-line:nth-child(2) > span { animation-delay: .24s; }
.hero-line:nth-child(3) > span { animation-delay: .32s; }
.hero-copy { animation: rise .8s var(--ease-out-expo) .5s both; }
.hero-cta  { animation: pop-in .7s var(--ease-out-back) .62s both; }
```

The masked line needs two elements — an outer clipping box and an inner
translating span:

```html
<span class="hero-line block overflow-hidden"><span>Invoices that feel</span></span>
```

```css
@keyframes rise-mask {
  from { transform: translateY(110%); }
  to   { transform: translateY(0); }
}
```

The ambient stage uses long, low-contrast loops:

```css
.ambient-blob-a { animation: drift 16s ease-in-out infinite; }
.ambient-ring   { animation: spin-slow 24s linear infinite; }
.ambient-text {
  background-image: linear-gradient(100deg, #d9f56d, #fff, #b8a9ff, #d9f56d);
  background-size: 250% 100%;
  background-clip: text;
  color: transparent;
  animation: shimmer 6s linear infinite;
}
```

The landing reveals are scroll-driven, with a static fallback. See chapter 03
for the timeline details:

```css
@supports (animation-timeline: view()) {
  .reveal {
    animation: rise .8s var(--ease-out-expo) both;
    animation-timeline: view();
    animation-range: entry 10% cover 32%;
  }
}
```

## Common mistakes

- **Everything at once.** No delay ladder means no hierarchy. The eye picks
  the largest element and ignores the rest.
- **Entrance longer than 900ms.** A hero that takes two seconds to assemble
  feels broken by the time the CTA appears.
- **Fading body copy from 0.** If the text carries the argument, do not make
  people wait to read it. Move the copy earlier or skip its animation.
- **Ambient motion at full contrast.** A spinning gradient behind body text
  makes the text harder to read, not the page more alive.
- **Hover-only CTA feedback.** Keyboard and touch users get nothing. Add
  `:focus-visible` and a real `:active` state.
- **A fake replay control.** A button labelled “Replay” that reloads the page —
  or does nothing — erodes trust. Either re-trigger the animation properly or
  label the honest action (“Refresh to replay”).

## Exercise — 60 min

Build a hero for a product you actually use. Requirements:

1. Five staged elements with a total entrance under 900ms.
2. At least one masked line, not a fade.
3. One ambient background loop between 16 and 24 seconds.
4. A primary CTA with hover, focus, and active states.
5. A feature section that reveals on entry, with a no-support fallback.
6. Test at 320px, 768px, and 1440px. The delay ladder must survive the
   reflow — do not rely on desktop-only absolute positioning.

Then remove one animation. If the page still reads well, leave it removed.

## Self-check rubric

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Sequence | Everything at once | Some stagger | Clear promise → proof → action order |
| Timing | > 1.2s total | 0.9–1.2s | < 900ms, feedback < 300ms |
| Masking | Only fades | One mask | Masks used where they help reading |
| Ambient | Distracting or absent | Present but strong | Slow, low-contrast, ignorable |
| CTA states | Hover only | Hover + focus | Hover, focus, active, disabled |
| Responsive | Breaks below 768px | Usable | Composed at 320 / 768 / 1440 |
| Fallback | Hidden without motion | Readable | Complete and intentional |

**16–18:** ship it. **12–15:** fix the weakest row. **Below 12:** rewrite the
sequence before touching the visuals.

## Go deeper

- Re-read chapter 17 of the UI/UX course (`frontend-ui-ux/concept17-motion`)
  for the duration and easing token system.
- Compare `cubic-bezier(0.16, 1, 0.3, 1)` (out-expo) with `ease-out`. The
  former starts faster and settles longer — better for entrances.
- Try the same hero with a 40ms stagger and then a 120ms stagger. Find the
  point where it stops reading as one gesture.
