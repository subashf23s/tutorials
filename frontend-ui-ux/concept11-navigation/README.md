# 11 · Navigation

> Navigation answers three questions: Where am I? Where can I go? How do I get
> back?

## Why this matters

Users don't read interfaces; they scan for the next step. If the navigation
doesn't reveal the structure of the product in a few seconds, they either ask
support or leave.

Most navigation problems are information architecture problems wearing a UI
costume. Nine flat items with no grouping isn't a styling issue — it's an
unranked list pretending to be a hierarchy.

## The principle

**Reveal structure, show location, and limit the number of choices at each
level.**

- **Reveal structure:** group related destinations under a heading. Five groups
  of three beats fifteen siblings.
- **Show location:** the current page is visually distinct *and* marked
  programmatically (`aria-current="page"`).
- **Limit choices:** around 7 items per level. Beyond that, group, promote, or
  move to a secondary surface.

### Choose the pattern by job

| Pattern | Best for | Avoid when |
| --- | --- | --- |
| **Top nav** | Marketing sites, 4–7 broad destinations | Deep apps with 20 sections |
| **Sidebar** | Apps with many sections, persistent context | Simple sites with 3 pages |
| **Tabs** | Peer views of the *same* object | Navigating between different objects |
| **Breadcrumbs** | Hierarchy deeper than two levels | Flat sites; never as primary nav |
| **Bottom bar** | 3–5 top-level mobile destinations | More than 5; secondary actions |
| **Command palette** | Power users, many actions | As the *only* way to navigate |

### Active state

The current item needs more than a color change:

```html
<a href="/invoices" aria-current="page" class="...">Invoices</a>
```

`aria-current` is what screen readers announce. Color alone also fails for
color-blind users. Use a background, a weight change, and a left indicator.

### Labels

- **Nouns your users say**, not internal names. "Clients", not "CRM entities".
- **Parallel grammar.** Don't mix "Invoices", "Manage clients", "Reports".
- **No cleverness.** "Hub", "Studio", "Workspace" mean nothing without context.
- **No dead ends.** If a nav item goes nowhere yet, don't ship it.

### Tabs are not navigation

Tabs switch between views of the same object (invoice → activity, payments,
notes). They should update the URL if the view is shareable, and they must not be
used to move between unrelated pages. Breadcrumbs show hierarchy, not browser
history.

### Mobile is a prioritization problem

The hamburger is a content decision disguised as a layout decision. Before you
hide everything, ask:

1. Which 3–5 destinations cover 90% of sessions? Keep them visible (bottom bar or
   scrollable tabs).
2. Which are secondary? Put them behind "More".
3. Which are account-level? Profile menu.

A navigation that requires two taps to reach the main screen is a product
problem, not a responsive one.

## Anatomy of an app sidebar

1. **Brand** — fixed height, links home.
2. **Primary groups** — 2–4 groups with a small uppercase label.
3. **Items** — icon + label, 32–40px tall, one active.
4. **Active indicator** — background + weight + `aria-current`.
5. **Persistent actions** — search, new invoice, upgrade.
6. **Account** — bottom-anchored, separated by a rule.
7. **Collapse** — optional; remember the state.
8. **Skip link** — first focusable element on the page.

## Tailwind in practice

A grouped sidebar with an honest active state:

```html
<nav aria-label="Primary" class="w-56 shrink-0 border-r border-neutral-200 p-3">
  <p class="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
    Workspace
  </p>
  <a href="/overview" class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100">
    Overview
  </a>
  <a href="/invoices" aria-current="page"
     class="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-neutral-900 shadow-sm ring-1 ring-neutral-200">
    Invoices
  </a>
</nav>
```

Tabs with correct semantics:

```html
<div role="tablist" aria-label="Invoice views" class="flex gap-6 border-b">
  <button role="tab" aria-selected="true" class="border-b-2 border-neutral-900 pb-2 text-sm font-medium">
    Activity
  </button>
  <button role="tab" aria-selected="false" class="pb-2 text-sm text-neutral-500">
    Payments
  </button>
</div>
```

(For a full implementation, use the ARIA tabs pattern with arrow-key support.)

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Structure | 9 flat items | 3 groups of 2–4 |
| Active state | None | Background + weight + `aria-current` |
| Labels | "CRM", "Ops", "Hub" | "Clients", "Reports", "Settings" |
| Mobile | Everything in one cramped row | Sidebar + scrollable top nav |
| Tabs | Buttons with no roles | `role="tab"` + `aria-selected` |
| Breadcrumb | Missing | Shows hierarchy above the tabs |
| Depth | Everything one click away (and meaningless) | Two levels, deliberate |

**The cost of refined:** grouping means some destinations are one click deeper,
and the sidebar takes horizontal space from content. Both are worth it when the
alternative is a flat list nobody can parse.

## Common mistakes

1. **Nine flat items.** No hierarchy, no scan path.
2. **No active state.** Users lose their place immediately.
3. **Ambiguous labels.** "Dashboard" for five different pages.
4. **Hamburger-only navigation.** Hides the product's structure.
5. **Tabs as page navigation.** Wrong semantics, broken back button.
6. **Breadcrumbs as primary nav.** They're a location aid, not a menu.
7. **Unlinked current items.** "You are here" should still be a valid link.
8. **No skip link.** Keyboard users tab through the entire nav on every page.

## Exercise — 45 min

1. In the naive panel, list all nine destinations. Group them into 3 groups and
   name each group.
2. Remove or merge at least two items that don't deserve top-level status.
3. Rebuild the nav with `aria-current="page"` on one item.
4. Add a breadcrumb above the page title that shows the hierarchy, not history.
5. Make it work at 320px: 3–5 primary destinations visible, the rest reachable
   within one tap.

## Self-check rubric

- [ ] Every destination is reachable in at most two clicks from home.
- [ ] The current page is marked visually and with `aria-current`.
- [ ] Groups are labeled, and each group has ≤5 items.
- [ ] Tabs use `role="tab"`/`aria-selected`; links use `<a href>`.
- [ ] Navigation survives 320px without hiding the primary destinations.

## Go deeper

- *Information Architecture* — Rosenfeld, Morville & Arango. Chapters on
  organization and labeling systems.
- Nielsen Norman Group — "Hamburger Menus and Hidden Navigation Hurt UX Metrics."
