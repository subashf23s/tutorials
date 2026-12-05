# UI/UX Learning Plan

A code-first UI/UX curriculum built with **plain HTML + Tailwind CSS v4**.
Each chapter is an isolated, self-contained concept demo you can open in a browser.

## Decisions locked in

| Decision | Choice | Why |
| --- | --- | --- |
| Stack | Plain HTML + Tailwind CLI (v4) | Zero framework noise; the design decision is the only variable |
| Design tools | None (code-first) | Learn by building and inspecting, not by drawing boxes |
| Level | Strong frontend dev, new to visual design | Skip HTML/CSS basics; focus on craft and reasoning |
| Pace | No fixed timeline, go deep | ~1 chapter per sitting, 1.5–3 hrs each |
| Chapters | 24 across 6 parts | Deep but each chapter is finishable in one session |
| Relationship | Isolated demos per concept | Easy to revisit a single idea later |
| Folder naming | `conceptNN-slug` | Sortable and self-documenting |
| Teaching voice | Principle-first + exercises + self-check rubric | Theory you can act on and grade yourself against |
| Emphasis | A11y, responsive, motion, tokens, UX research, portfolio | All of it, woven into every chapter rather than a footnote |

## Repo shape

The repo is a tutorials hub. Each subject is a self-contained folder; this course
is the `frontend-ui-ux/` topic.

```
ui-ux-design/                 # repo root = tutorials hub
├── README.md                 # index of tutorial folders
├── .gitignore                # shared ignore rules
└── frontend-ui-ux/           # this course
    ├── plan.md               # this file
    ├── package.json          # @tailwindcss/cli, scripts: build / watch / serve
    ├── src/input.css         # @import "tailwindcss"; @source; @theme tokens
    ├── dist/tailwind.css     # single compiled stylesheet (gitignored)
    ├── index.html            # course map: all 24 chapters + progress
    ├── concept01-vocabulary/
    │   ├── README.md         # the lesson
    │   └── index.html        # "Naive" vs "Refined" side-by-side demo
    ├── concept02-spacing/
    │   ├── README.md
    │   └── index.html
    └── ...
```

Future topics (`dsa/`, `system-design/`) sit next to `frontend-ui-ux/` and keep
their own dependencies, build step, and entry point. No imports across topics.

**One shared stylesheet per topic.** `src/input.css` globs every
`concept*/**/*.html` with `@source`, so a single `npm run watch` rebuilds all
chapters in this course. No per-folder config, no drift between demos. Other
topics keep their own stylesheet and build.

## Demo page anatomy (identical in all 24)

- Thin sticky header: course link, chapter number + title, `Naive` / `Refined`
  toggle, link to `README.md`
- The demo itself, full width of the stage
- A viewport-width chip (bottom right) so you can *see* when a responsive
  decision kicks in
- Annotations underneath: what changed and why, in numbered list form
- Toggle state persists per chapter via `localStorage`

## README skeleton (identical in all 24)

1. **Why this matters** — one paragraph, a concrete failure mode
2. **The principle** — named, with the underlying rule (e.g. "proximity beats
   borders")
3. **Anatomy** — annotated list of the decision points
4. **Tailwind in practice** — 2–3 annotated snippets, not a wall of code
5. **Naive vs refined** — what changes and why, plus the *cost* of each choice
6. **Common mistakes** — 3–5, each with a visible symptom
7. **Exercise** — 30–60 min, one deliverable, tied to that chapter's demo
8. **Self-check rubric** — 5 yes/no questions
9. **Go deeper** — 1–2 references maximum

---

## The curriculum

### Part 1 — Seeing: visual fundamentals

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 01 | `concept01-vocabulary` | Hierarchy, contrast, alignment, proximity, balance. How to *look* at a UI and name what's wrong. | Landing hero | Critique 3 real sites with the 5 terms; rewrite one hero's hierarchy |
| 02 | `concept02-spacing` | 4/8pt scale, rhythm, whitespace as grouping, padding vs margin, density | Pricing cards | Rebuild a cramped card grid using one spacing scale only |
| 03 | `concept03-typography` | Type scales, measure (~65ch), line-height by size, weight as hierarchy, pairing | Article + product page | Fix a wall-of-text page; build a 6-step type scale |
| 04 | `concept04-color` | Hue/value/chroma, functional palettes, WCAG contrast math, semantic vs decorative color | Marketing section | Build a 9-step brand ramp + verify 4.5:1 both directions |

### Part 2 — Structure: layout systems

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 05 | `concept05-layout` | Box model intuition, containment, max-width, breakout, reading order | Docs/blog layout | One page, three containment widths, justified |
| 06 | `concept06-flexbox` | Nav bars, toolbars, media objects, `justify` vs `grow`, wrap behavior | App top bar | Build a nav that survives 320px without a hamburger |
| 07 | `concept07-grid` | 12-col vs `auto-fit`/`minmax`, asymmetric grids, grid areas, container queries | Dashboard shell | Reflow a 3-col dashboard to 1-col with container queries, not media queries |
| 08 | `concept08-responsive` | Mobile-first reasoning, breakpoint *decisions* (not Tailwind defaults), `clamp()` fluid type/space, touch targets ≥44px | Marketing + app hybrid | One page at 320/768/1440 with no horizontal scroll and no cramped text |

### Part 3 — Components: interface anatomy

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 09 | `concept09-buttons` | Action hierarchy (primary/secondary/tertiary/destructive), affordance, hover/active/disabled/focus-visible/loading | Form footer | Build a 4-level button system with all 5 states |
| 10 | `concept10-forms` | Labels above fields, placeholder misuse, inline validation timing, error copy, required vs optional | Signup flow | Rebuild a 7-field form; cut it to 4 fields without losing information |
| 11 | `concept11-navigation` | Top nav vs sidebar vs tabs vs breadcrumbs, active state, deep-linkability, mobile patterns | SaaS app | Restructure a 9-item nav into a legible hierarchy |
| 12 | `concept12-cards-lists` | Information density, scan patterns (F/Z), truncation, metadata hierarchy, table vs list vs card | Admin table | Same 6 records as table, list, and card — argue when each wins |
| 13 | `concept13-overlays` | Modals, popovers, drawers, toasts. Layering, scrim, focus trap, dismissal, motion | App interactions | Redesign a destructive confirm + its success toast |

### Part 4 — Systems: scale and consistency

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 14 | `concept14-tokens` | Naming (`--color-surface-raised`), primitive → semantic → component layers, `@theme` in v4, why arbitrary values rot | Whole repo | Retrofit tokens into chapters 1–13's worst offenders |
| 15 | `concept15-variants` | Component APIs, variants vs one-offs, composition, class strategies, when *not* to abstract | Button/card/input set | Extract 3 components; write a "do not add a prop for this" rule |
| 16 | `concept16-theming` | Dark mode as a *system*, elevation without shadows, `@custom-variant dark`, contrast traps, brand theming | Settings page | Ship light + dark that passes contrast in both |
| 17 | `concept17-motion` | Duration/easing curves, intent (feedback vs orient vs delight), stagger, `prefers-reduced-motion`, when motion hurts | Mobile app | Add 3 purposeful transitions and delete 3 gratuitous ones |

### Part 5 — UX: thinking in flows

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 18 | `concept18-ux-heuristics` | Mental models, Nielsen's 10, cognitive load, Fitts/Hick/Jakob in practice | Checkout | Heuristic audit of a real checkout; fix the top 3 |
| 19 | `concept19-flows` | Jobs-to-be-done, task flows, wireframing in HTML (faster than Figma for you), happy path first | Mobile onboarding | Wireframe a 5-step flow in plain HTML before styling |
| 20 | `concept20-states` | Empty, loading, error, partial, success, offline. Skeletons vs spinners, recovery paths | Dashboard | Design all 6 states for one data widget |
| 21 | `concept21-accessibility` | Semantics, focus order, keyboard, `aria-*` when actually needed, WCAG AA as a floor, screen-reader pass | Any chapter | Full keyboard + SR pass on your chapter 12 table |

### Part 6 — Craft: real work

| # | Folder | Teaches | Demo domain | Exercise |
| --- | --- | --- | --- | --- |
| 22 | `concept22-data-display` | Visual encoding, chart honesty, table density, sparklines, number formatting | Dashboard | Rebuild one chart that doesn't lie |
| 23 | `concept23-critique` | Self-review method, before/after diffs, writing rationale, presenting decisions | Your own work | Full audit of chapters 1–22, ranked fix list |
| 24 | `concept24-case-study` | Pick one domain, build it end-to-end, document decisions as a portfolio case study | Your choice | Ship + write a 1-page case study |

---

## Tailwind v4 specifics baked in

- `src/input.css` uses `@import "tailwindcss"` and explicit `@source` globs.
- **Chapters 1–13 intentionally use the default palette and arbitrary values.**
  Chapter 14 makes you feel that pain, then fixes it with `@theme` tokens.
- Container queries (ch 7), `@custom-variant` (ch 16), and `@utility` (ch 15)
  are v4-native — no plugins needed.
- Dark mode via
  `@custom-variant dark (&:where(.dark, .dark *))`, not `darkMode: 'class'`.

## Workflow

Run these from `frontend-ui-ux/`:

```bash
npm install          # once
npm run dev          # Tailwind watch — rebuilds dist/tailwind.css on save
npm run serve        # static server at http://localhost:3000 (second terminal)
npm run build        # one-off minified build
```

Open `index.html` in this folder for the course map.

## Progress tracking

The course map reads/writes a `uiux-progress` array in `localStorage`.
Check a chapter when you've finished its exercise **and** passed its rubric.
Aim for 24/24, not 24 green checkmarks in one weekend.

## Rules of engagement

1. **Do the exercise before reading the rubric.** Grading yourself against
   answers you already read is worthless.
2. **Chapter 1 is not optional.** Critique is the skill every other chapter
   depends on.
3. **Do not refactor old chapters when a new one lands.** The progression from
   naive to systematic is the lesson. Chapter 23 audits it deliberately.
4. **Open the demo at 320px, 768px, and 1440px.** Every chapter. No exceptions.
5. **Name the principle before you name the fix.** "It feels cramped" is not a
   critique; "the spacing scale is inconsistent" is.

## Build log

| Date | Work |
| --- | --- |
| 2026-12-04 | Scaffolded repo, Tailwind v4 build, course map, Part 1 (ch 01–04) |
| 2026-12-05 | Part 2 (ch 05–08): layout, flexbox, grid, responsive. Interactive container-query and breakpoint demos. Course map updated for 01–08. |
| 2026-12-05 | Part 3 (ch 09–13): buttons, forms, navigation, cards & lists, overlays. Seven-state button gallery, blur-validated form, view-switching data table, native `<dialog>` + undo toast. Course map updated for 09–13. |
| 2026-12-05 | Part 4 (ch 14–17): design tokens (`@theme` primitive/semantic/component tier), variant gallery composed from three maps, class-scoped dark theme with Light/Dark/System, and a motion demo with a reduced-motion simulator. Course map updated for 14–17. |
| 2026-12-05 | Part 5 (ch 18–21): checkout heuristic audit with error summary, clickable five-step onboarding wireframe, six-state revenue widget with working retry, and an accessibility pair with highlight-issues overlay and keyboard/SR patterns. Course map updated for 18–21. |
| 2026-12-05 | Part 6 (ch 22–24): honest-vs-truncated chart demo with table fallback and density switch, a ranked critique board with impact/effort matrix, and a weak-vs-strong portfolio case study with a saved checklist. Course map fully wired: 24/24 chapters live. |
| 2026-12-05 | Final verification: stylesheet rebuilt (64.5K), 124 local refs across 25 pages checked with 0 broken, course map at 24/24 chapters with progress tracking, all Part 1–6 demos screenshot-reviewed. |
| 2026-12-05 | Restructured the repo into a tutorials hub. The full course now lives in `frontend-ui-ux/`; the root README indexes topics, and future folders (`dsa/`, `system-design/`) keep their own dependencies and build. All internal links and the Tailwind build moved with the course. |
