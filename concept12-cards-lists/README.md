# 12 · Cards & Lists

> Choosing a container is an information-architecture decision, not a style
> preference.

## Why this matters

The same six records can be a table, a list, or a grid of cards. Each one makes a
different task easy and a different task hard.

- A **table** makes comparison easy: scan down a column, sort, filter.
- A **list** makes scanning easy: one primary attribute per row, actions close by.
- **Cards** make browsing easy: images, heterogeneous content, equal visual
  weight.

Pick the wrong one and users will fight the interface. A card grid of invoices is
pretty and useless when you need to find the one that's overdue.

## The principle

**Match the container to the task. Density follows the task, not the aesthetic.**

Ask three questions:

1. **Is the user comparing attributes across records?** → table.
2. **Is the user scanning for one thing and acting on it?** → list.
3. **Is the user browsing heterogeneous content?** → cards.

### Table, list, or card

| Need | Table | List | Cards |
| --- | --- | --- | --- |
| Compare 4+ attributes | ✅ | ❌ | ❌ |
| Sort / filter many records | ✅ | ⚠️ | ❌ |
| Scan one value per row | ⚠️ | ✅ | ⚠️ |
| Per-row actions | ⚠️ | ✅ | ✅ |
| Images / rich media | ❌ | ⚠️ | ✅ |
| Mobile | scroll | ✅ | ✅ |
| Equal visual weight | ❌ | ⚠️ | ✅ |

### Numbers and alignment

- **Right-align numeric columns.** Digits have place value; left-aligned numbers
  are harder to compare.
- **Use `tabular-nums`** so digits share a width.
- **Left-align text, right-align numbers, center almost nothing.**
- Put the **key value first** in a list row: amount, name, or status — whichever
  drives the decision.

### Density

| Density | Row height | Use |
| --- | --- | --- |
| Compact | 32–40px | Internal tools, power users |
| Comfortable | 48–56px | Default SaaS |
| Relaxed | 64px+ | Marketing, touch-first |

Density is a dial on one scale (chapter 02), not a new set of values.

### Truncation rules

- **Names, titles, subjects:** truncate at the end (`truncate`).
- **File paths, emails, IDs:** truncate in the middle if you can.
- **Never truncate the only identifying field** without a `title` or tooltip.
- Always keep a stable column width so rows don't jump.

### Tables on mobile

Do **not** turn a comparison table into a pile of cards. You destroy the
comparison. Put it in `overflow-x-auto`, keep the header row, and add a visual
hint that it scrolls. If the table is truly the wrong pattern on mobile, the
content probably isn't tabular.

## Anatomy of a data row

1. **Primary identifier** — name or title, `font-medium`.
2. **Secondary metadata** — ID, email, owner, `text-sm text-neutral-500`.
3. **Key value** — amount/status, right-aligned or trailing.
4. **Status** — badge with icon + label, not color alone.
5. **Timestamp** — `text-xs`, muted, `tabular-nums`.
6. **Actions** — visible on hover/focus, always reachable by keyboard.
7. **Row height** — padding-driven, 48–56px.
8. **Separator** — a single 1px rule or generous space; not both plus zebra.

## Tailwind in practice

A table that survives small screens:

```html
<div class="overflow-x-auto rounded-xl border border-neutral-200">
  <table class="w-full min-w-[36rem] text-left text-sm">
    <thead class="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
      <tr>
        <th class="px-4 py-2.5 font-medium">Client</th>
        <th class="px-4 py-2.5 text-right font-medium">Amount</th>
        <th class="px-4 py-2.5 font-medium">Status</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-neutral-200">
      <tr class="hover:bg-neutral-50">
        <td class="px-4 py-3 text-neutral-900">Northwind Trading</td>
        <td class="px-4 py-3 text-right tabular-nums text-neutral-900">$4,200.00</td>
        <td class="px-4 py-3">…badge…</td>
      </tr>
    </tbody>
  </table>
</div>
```

A list row with truncation that actually works:

```html
<li class="flex items-center gap-3 px-4 py-3">
  <div class="min-w-0 flex-1">
    <p class="truncate text-sm font-medium">Northwind Trading Company</p>
    <p class="truncate text-sm text-neutral-500">Invoice #1042</p>
  </div>
  <p class="shrink-0 text-sm tabular-nums">$4,200</p>
</li>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Columns | 8, cramped | 5, each earning its width |
| Numbers | Centered | Right-aligned, `tabular-nums` |
| Borders | Zebra + borders + hover | One divider; hover only |
| Status | Colored text only | Badge + label + icon |
| Names | Truncated with no tooltip | Ellipsis + `title` |
| Mobile | Horizontal clipping | Scroll container with hint |
| Container | Table for everything | Table / list / cards, chosen by task |

**The cost of refined:** the view switcher means three layouts to maintain, and
tables need real column decisions. That's the job — the alternative is one layout
that's wrong for two of the three tasks.

## Common mistakes

1. **Cards for comparable data.** Comparison becomes impossible.
2. **Centered numbers.** The one alignment rule everyone breaks.
3. **Zebra + full borders + hover.** Pick one separator.
4. **Eight columns at 320px.** Something has to go.
5. **Truncating the identifier.** Users can't tell rows apart.
6. **Status by color alone.** Add a label.
7. **Actions only on hover.** Keyboard and touch users never see them.
8. **Collapsing tables into cards on mobile.** You lose the comparison.

## Exercise — 45 min

1. Open the refined demo and switch between Table, List, and Cards.
2. For each of these tasks, pick a container and write down why:
   - "Find every invoice over $5,000 that's overdue."
   - "Open Northwind's latest invoice and send a reminder."
   - "Browse the five clients you work with most, by logo."
3. Rebuild the naive table: five columns max, right-aligned amounts, one divider,
   status badges.
4. Make it work at 320px without hiding the Amount or Status columns.

## Self-check rubric

- [ ] The container matches the comparison/browsing task.
- [ ] Numeric columns are right-aligned and use `tabular-nums`.
- [ ] There is only one separator treatment per row.
- [ ] Identifiers are never truncated without a fallback.
- [ ] At 320px, critical columns remain reachable.

## Go deeper

- *Designing Interfaces* — Jenifer Tidwell. The "Data Tables" and "Lists" patterns.
- Refactoring UI — Chapter 7, "Designing for density."
