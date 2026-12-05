# Motion Lab

Six chapters of copyable CSS animation examples — hero entrances, hover
micro-interactions, scroll-driven motion, page transitions, text and SVG, and
the performance rules that keep it all at 60fps.

**Start here → open [`index.html`](./index.html).**

Everything is plain HTML, Tailwind CSS v4, and vanilla CSS. There is no
JavaScript in any demo. No GSAP, no Framer Motion, no observers.

## Quick start

From this folder (`animations/`):

```bash
npm install          # once
npm run dev          # rebuilds dist/tailwind.css on save
npm run serve        # http://localhost:3001 in a second terminal
```

Or build once and open the files directly:

```bash
npm run build
```

`dist/` is generated and gitignored. If the pages look unstyled, you have not
built yet.

## The chapters

| # | Chapter | You will learn |
| --- | --- | --- |
| 01 | [Hero & landing](./01-hero-landing/) | Staged entrances, delay ladders, masked text, ambient loops, CTA states, a full landing flow |
| 02 | [Hover & micro-interactions](./02-hover-micro/) | Button feedback, card lift, icon morphs, tooltips, switches, link treatments, image wipes |
| 03 | [Scroll motion](./03-scroll/) | Reading progress, reveals on entry, parallax, sticky scrollytelling, snap galleries, scroll-linked colour |
| 04 | [Page & view transitions](./04-transitions/) | Cross-document morphs, theme swaps, modals, popovers, tabs, accordions, success states |
| 05 | [Text & SVG](./05-text-svg/) | Line and word reveals, typewriter, shimmer, marquee, SVG line drawing, CSS counters, scroll highlights |
| 06 | [Performance](./06-performance/) | Transform vs layout, paint cost, `will-change`, `content-visibility`, reduced motion, the 16.7ms budget |

## How to use a chapter

1. Read the chapter README first. It names the principle and the one thing the
   demo is trying to prove.
2. Open the demo and scroll it slowly. Then open it at 320px, 768px, and
   1440px. Motion changes with width more often than you expect.
3. View source. Every effect is in the page's `<style>` block or in
   `src/input.css`. Copy the selector, not the whole page.
4. Do the exercise at the end of the README before reading its rubric.
5. Change one variable — duration, distance, delay, easing — and see what
   breaks. That is the actual lesson.

## House rules

- **Motion must explain a change or direct attention.** If it does neither, cut
  it.
- **Animate `transform` and `opacity`.** Everything else is a measured
  exception.
- **100–300ms for feedback, 300–700ms for entrances, 16s+ for ambient.** A
  landing page is not a loading screen.
- **Nothing hides behind motion.** Without animation support, every page must
  still be readable and complete.
- **Ship a `prefers-reduced-motion` path.** This lab does it globally in
  `src/input.css`, with a deeper discussion in chapter 06.

## Browser support and fallbacks

The lab deliberately uses modern CSS. Each feature has a graceful fallback:

| Feature | Used in | Without support |
| --- | --- | --- |
| `animation-timeline` | 01, 03, 05 | Content appears at its final state; no scroll effects |
| `@starting-style` | 04 | Popover appears instantly instead of animating |
| Popover API | 04 | Button does nothing; the page is still readable |
| `@view-transition` | 04 | Normal page navigation; no morph |
| `@property` counter | 05 | Counter shows the final value; only the count-up is skipped |
| `:has()` | 04, 06 | Theme/tab demos stay on the default state |
| `content-visibility` | 06 | List renders normally, just without the optimisation |

No demo depends on JavaScript, so there is no hydration or event-listener
failure mode. If a CSS feature is missing, the content is still there.

## Folder shape

```
animations/
├── index.html                  # lab index
├── package.json                # Tailwind CLI, port 3001
├── src/input.css               # theme tokens, shared keyframes, reduced motion
├── dist/tailwind.css           # generated, gitignored
├── 01-hero-landing/
│   ├── README.md
│   └── index.html
├── 02-hover-micro/
├── 03-scroll/
├── 04-transitions/
├── 05-text-svg/
└── 06-performance/
```

## Adding a chapter

1. Create `07-your-topic/` with `README.md` and `index.html`.
2. Link it from the root `index.html` grid and from the previous chapter's
   "Next" bar.
3. Put page-specific CSS in the page's `<style>` block. Put anything shared in
   `src/input.css`.
4. Rebuild and verify the demo at 320px, 768px, and 1440px with reduced motion
   enabled.
