# 06 · Flexbox

> Flexbox distributes free space along one axis. Everything else is a corollary.

## Why this matters

Nav bars, toolbars, card footers, media objects, button rows, breadcrumbs, chat
messages — every one of them is a one-dimensional layout problem, and flexbox is
the right tool for all of them.

Most flexbox bugs are not flexbox bugs. They're one of three things:

1. `justify-between` used with three or more groups.
2. A missing `min-w-0`, so long text refuses to shrink and pushes the layout
   sideways.
3. Hiding content at small widths when wrapping or scrolling would have worked.

## The principle

**Decide the axis. Then decide who grows, who shrinks, and who wraps.**

`flex-row` (default) distributes along the horizontal axis; `flex-col` along the
vertical. `justify-*` works on that axis; `items-*` works on the cross axis.

Free space is the key idea: flexbox measures the children, adds them up, and
hands out whatever is left. If nothing is set to grow, the leftover space just
sits at the end. That's why a lone `flex` container with no `justify` looks
left-packed.

### Who gets the space

| Utility | What it means | Use when |
| --- | --- | --- |
| `flex-1` | grow 1, shrink 1, basis 0 | Equal columns regardless of content |
| `grow` | grow 1, basis auto | One item absorbs leftover space |
| `grow-0` | don't grow | Content-sized items |
| `shrink-0` | don't shrink | Icons, avatars, timestamps |
| `w-full` | width 100% | Stacked mobile buttons (inside `flex-col`) |

The difference between `flex-1` and `grow` matters more than it looks:
`flex-1` sets `flex-basis: 0`, so content length stops affecting width. `grow`
keeps content as the starting size and distributes only the remainder.

### The `min-w-0` rule

A flex item's default minimum width is `auto`, which means "at least as wide as
my longest unbreakable word." Long content therefore refuses to shrink — and
your layout overflows instead of truncating.

```html
<div class="flex items-center gap-3">
  <img class="size-10 shrink-0 rounded-full" ... />
  <!-- min-w-0 lets truncate actually work -->
  <div class="min-w-0 flex-1">
    <p class="truncate font-medium">A very long invoice subject line…</p>
    <p class="truncate text-sm text-neutral-500">Northwind Trading Company</p>
  </div>
  <span class="shrink-0 text-xs text-neutral-400">2d</span>
</div>
```

Memorize this: **`truncate` inside a flex child does nothing without `min-w-0`.**

### `gap`, not margins

Use `gap-*` on the parent for spacing between siblings. Margins on flex children
need `:last-child` exceptions, break under wrapping, and collapse in confusing
ways. `gap` also respects `flex-wrap` automatically.

Use `ml-auto` only for the deliberate case of pushing **one** item to the far
side inside an otherwise left-packed row.

### Wrapping vs hiding

When a row runs out of room you have four options, in order of preference:

1. **Wrap** — `flex-wrap`. Good for tag lists and button groups.
2. **Scroll** — `overflow-x-auto` + `whitespace-nowrap`. Good for tabs and
   sub-navigations where items are peers.
3. **Collapse into a menu** — good for primary navigation, worst for secondary.
4. **Hide** — only for genuinely secondary content.

A hamburger is not a mobile strategy. It hides information; it doesn't
prioritize it.

## Anatomy of a top bar

1. **Brand** — `shrink-0`. It should never squash.
2. **Primary nav** — `min-w-0 flex-1`, with `overflow-x-auto` if items are peers.
3. **Search** — flexible, but capped (`max-w-xs`).
4. **Actions** — `shrink-0`, icon buttons with `aria-label`.
5. **Account** — `shrink-0` avatar, usually last.
6. **Gap** — one value for the whole bar, not per item.
7. **Height** — set by padding (`py-3`), not a fixed height, so text size changes
   don't clip.

## Tailwind in practice

A bar that survives 320px without a hamburger:

```html
<div class="flex items-center gap-4 border-b border-neutral-200 bg-white px-4 py-3">
  <a class="flex shrink-0 items-center gap-2 font-semibold">
    <span class="size-6 rounded bg-neutral-900"></span>
    Ledgerly
  </a>

  <!-- shrinks, then scrolls; never pushes the actions off-screen -->
  <nav class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
    <a class="shrink-0 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap hover:bg-neutral-100">
      Invoices
    </a>
    <!-- ... -->
  </nav>

  <div class="flex shrink-0 items-center gap-2">
    <button class="size-9 rounded-md border" aria-label="Search">…</button>
    <div class="size-8 rounded-full bg-neutral-300"></div>
  </div>
</div>
```

A footer pinned to the bottom of a card, whatever the content height:

```html
<article class="flex flex-col">
  <h3>…</h3>
  <p>…</p>
  <button class="mt-auto">Open</button>   <!-- mt-auto inside a column -->
</article>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Bar layout | `justify-between` across 3 groups | Brand + flexible nav + fixed actions |
| Small widths | Nav declared, row overflows | Nav shrinks then scrolls |
| Icons/avatar | Shrink and distort | `shrink-0` |
| Long text | Pushes timestamp off-screen | `min-w-0` + `truncate` |
| Spacing | Per-item margins | One `gap-*` on the parent |
| Row height | Fixed `h-10` | Padding-driven `py-3` |

**The cost of refined:** `overflow-x-auto` on a nav is discoverable only if there
is a visual hint (a fade edge or partial item). A fully hidden scrollbar is
cleaner but less obvious. Test it on a real phone before shipping.

## Common mistakes

1. **`justify-between` with three or more items.** The middle item drifts; use
   explicit groups instead.
2. **Missing `min-w-0`.** Truncation silently fails and the layout overflows.
3. **Fixed widths on flexible children.** `w-64` on a text block that needs to
   shrink.
4. **`flex-1` on an icon.** It stretches; use `shrink-0`.
5. **Hiding primary content below `md`.** Stack it, scroll it, or shorten it.
6. **Flex for two-dimensional layouts.** That's grid's job (chapter 07).
7. **`items-center` on a paragraph.** Centers each line's box, not the text
   baseline — use `items-start` for multi-line content.

## Exercise — 45 min

**Part A (20 min).** Make the naive top bar survive 320px **without a hamburger**.
Constraints: brand stays visible, all five nav items remain reachable, search and
avatar never leave the screen.

**Part B (25 min).** Rebuild one inbox row as a media object: avatar, two lines of
text, timestamp. The subject must truncate at 320px, the timestamp must stay
visible, and the avatar must not distort.

Add a comment on the line that makes truncation actually work.

## Self-check rubric

- [ ] No horizontal scroll at 320px.
- [ ] Every icon/avatar has `shrink-0`.
- [ ] At least one `min-w-0` appears next to a `truncate`.
- [ ] Spacing comes from `gap`, not margins on children.
- [ ] The bar uses groups, not a single `justify-between`.

## Go deeper

- *Every Layout* — "The Cluster" and "The Switcher." Both are flexbox patterns
  worth internalizing.
- CSS-Tricks — "A Complete Guide to Flexbox." Keep it open while building.
