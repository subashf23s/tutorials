# 03 · Typography

> Most interfaces are 90% text. Type *is* the interface.

## Why this matters

You can drop a beautiful palette and perfect spacing onto a page and still lose
the reader, because the body copy runs 120 characters wide, sits at `1.2`
line-height, and is colored `#9ca3af` on white.

Typography is not decoration. It's the reading experience. And unlike color,
people notice bad type immediately — they just say "it's hard to read" instead of
"your measure is too long."

## The principle

**A small scale, a readable measure, and leading that shrinks as type grows.**

Three numbers do most of the work:

- **Scale** — a fixed set of sizes with a consistent ratio (1.125–1.333).
- **Measure** — 45–75 characters per line. Target ~65.
- **Leading** — line-height as a multiple of font-size, inversely related to size.

### Scale

Pick a ratio and stick to it. Tailwind's default scale is already a sane,
slightly-compressed ladder:

| Token | px | Use |
| --- | --- | --- |
| `text-xs` | 12 | Metadata, labels, badges |
| `text-sm` | 14 | UI text, secondary copy, captions |
| `text-base` | 16 | Body |
| `text-lg` | 18 | Lead paragraphs, large body |
| `text-xl` | 20 | Card titles |
| `text-2xl` | 24 | Section headings |
| `text-3xl` | 30 | Page headings |
| `text-4xl`–`text-6xl` | 36–60 | Hero only |

**Three to four sizes per screen.** If you reach for `text-[17px]`, you're
solving a spacing problem with type.

### Measure

The eye needs a short return sweep. Past ~75 characters, readers lose their
place on the way back to the left edge.

```html
<p class="max-w-prose ...">   <!-- 65ch, the safe default -->
```

`max-w-prose` is the single most underused Tailwind class.

### Leading

Small text needs more line-height; large text needs less, because the eye can
track bigger shapes more easily.

| Size | Line-height |
| --- | --- |
| Body (`16px`) | `1.6`–`1.75` |
| Subhead (`20–24px`) | `1.4`–`1.5` |
| Headline (`36px+`) | `1.05`–`1.2` |

`leading-tight` (1.25) on a 16px paragraph is a bug. On a 48px headline it's
correct.

### Weight and tracking

- **Two weights, maximum.** Usually 400 for body, 600 for emphasis. Bold is not
  a decoration; it's a hierarchy tool.
- **Negative tracking on big text.** `tracking-tight` on headlines. Large type
  set at default tracking looks loose and amateur.
- **Positive tracking on small caps.** `tracking-[0.18em]` on eyebrows and
  overlines. All-caps text needs air.

### Alignment

- **Left-align body text** in left-to-right languages. Non-negotiable.
- **Never justify** without hyphenation — you get "rivers" of white space.
- **Center only short strings** (headlines, one-line decks). Centering a
  paragraph destroys the return sweep.
- **Avoid all-caps paragraphs.** Capitals have uniform height, which removes the
  word-shape cues readers rely on.

## Anatomy of an article page

1. **Container** — `max-w-prose mx-auto` for the text column.
2. **Eyebrow** — small, uppercase, tracked, accent color.
3. **Title** — large, tight tracking, balanced line breaks.
4. **Dek** — one-sentence summary, larger than body, muted color.
5. **Meta** — author, date, reading time in `text-sm`, low contrast.
6. **Body** — `text-base`/`text-lg` with `leading-relaxed` or looser.
7. **Subheads** — a clear size step down from the title, with space above >
   space below.
8. **Pull quote** — larger type, a left rule, and nothing else competing.
9. **Lists** — generous item spacing; markers aligned to the text edge.
10. **Numbers** — `tabular-nums` anywhere digits must align in columns.

## Tailwind in practice

A comfortable reading column:

```html
<article class="mx-auto max-w-prose px-6 py-16">
  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
    Freelance finance
  </p>

  <h1 class="mt-3 text-balance text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
    How to price work you've never done before
  </h1>

  <p class="mt-5 text-xl leading-relaxed text-neutral-600">
    A repeatable method for quoting projects when the scope is unclear.
  </p>

  <p class="mt-8 text-[1.0625rem] leading-[1.75] text-neutral-700">
    ...
  </p>
</article>
```

Two details that do a lot:

```html
<h1 class="text-balance ...">      <!-- avoids a lonely last word -->
<p class="text-pretty ...">        <!-- avoids orphans in body text -->
<td class="tabular-nums ...">      <!-- digits line up in columns -->
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Measure | Full width (~120ch) | `max-w-prose` (~65ch) |
| Body leading | `leading-tight` (1.25) | `leading-[1.75]` |
| Body color | `text-gray-400` on white | `text-neutral-700` |
| Sizes | Six near-identical steps | Four clear steps |
| Alignment | Justified + centered | Left-aligned |
| Headline tracking | Default | `tracking-tight` |
| Emphasis | Italic + bold + caps everywhere | Weight only, sparingly |
| Line breaks | Ragged, orphaned words | `text-balance` on the title |

**The cost of refined:** a narrower column wastes horizontal space on large
screens, and larger type means more scrolling. Both are correct trades for
reading. For a dashboard table, you'd invert them: more density, smaller type,
tighter leading.

## Common mistakes

1. **Too many sizes.** Five steps within 2px of each other reads as a mistake.
2. **Measure over 80ch.** The most common readability bug on the web.
3. **Light gray body text.** `text-neutral-400` on white is ~2.8:1 — below AA.
4. **Tight leading at body size.** Lines collide visually.
5. **Centered paragraphs.** Fine for a two-line hero deck, wrong for prose.
6. **Justified text without hyphenation.** Rivers everywhere.
7. **Bold as decoration.** If everything is bold, hierarchy is gone.

## Exercise — 45 min

**Part A (15 min).** In the naive panel, list every typographic problem you can
name using the vocabulary above. Aim for eight.

**Part B (30 min).** Fix the article using only the four-size scale
`text-sm / text-base / text-xl / text-4xl`, one body color, and `max-w-prose`.
Then answer:

- What's the character count per line at 1440px? (Rough count is fine.)
- What is the line-height multiple on body text?
- Which single change improved readability the most?

## Self-check rubric

- [ ] Body text measures roughly 45–75 characters per line.
- [ ] Body line-height is at least 1.6.
- [ ] Headline uses negative tracking; eyebrow uses positive tracking.
- [ ] Exactly four type sizes are visible in the article body.
- [ ] Body text passes contrast (≥4.5:1) against its background.

## Go deeper

- *Practical Typography* — Matthew Butterick (free online). Read "Summary of
  key rules" first; it's 15 minutes.
- *Refactoring UI* — Chapter 6, "Typography."
