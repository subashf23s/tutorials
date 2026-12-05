# UI/UX, in code

A self-paced UI/UX curriculum where every concept is a runnable HTML page.
No Figma, no framework — just Tailwind, a browser, and 24 focused exercises.

**Start here → open [`index.html`](./index.html) for the course map.**

## Quick start

From this folder (`frontend-ui-ux/`):

```bash
npm install     # once
npm run dev     # rebuilds dist/tailwind.css on save (leave running)
npm run serve   # http://localhost:3000 in a second terminal
```

Or build once and open the HTML files directly:

```bash
npm run build
```

`dist/` is generated and gitignored. If styles look missing, you haven't built.

## How a chapter works

Each `conceptNN-slug/` folder contains exactly two files:

| File | Purpose |
| --- | --- |
| `README.md` | The lesson: principle → anatomy → snippets → mistakes → exercise → rubric |
| `index.html` | The demo. Toggle **Naive / Refined**, resize the window, inspect the markup |

Read the README, open the demo, then do the exercise. Do not read the rubric
before attempting the exercise.

## Course map

| Part | Chapters |
| --- | --- |
| 1 · Seeing | 01 Vocabulary · 02 Spacing · 03 Typography · 04 Color |
| 2 · Structure | 05 Layout · 06 Flexbox · 07 Grid · 08 Responsive |
| 3 · Components | 09 Buttons · 10 Forms · 11 Navigation · 12 Cards & lists · 13 Overlays |
| 4 · Systems | 14 Tokens · 15 Variants · 16 Theming · 17 Motion |
| 5 · UX | 18 Heuristics · 19 Flows · 20 States · 21 Accessibility |
| 6 · Craft | 22 Data display · 23 Critique · 24 Case study |

Full rationale, conventions, and rules of engagement live in [`plan.md`](./plan.md).

## Conventions

- **Folders:** `conceptNN-slug`, zero-padded, sorted.
- **Classes:** Tailwind utilities only. A `<style>` block is allowed only when a
  lesson is *about* raw CSS (motion, container queries, tokens).
- **Demo chrome** is identical across chapters so the *content* is the only
  variable: sticky header, Naive/Refined toggle, viewport chip, annotations.
- **No build step per chapter.** One stylesheet for the whole repo.
- **Arbitrary values are legal until chapter 14.** Then they are a smell.

## The one rule

> Name the principle before you name the fix.

"It feels cramped" is not a critique. "The spacing scale is inconsistent and
proximity is doing no work" is.
