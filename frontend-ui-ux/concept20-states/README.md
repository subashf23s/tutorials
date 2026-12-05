# 20 · States

> The happy path is the demo. The other five states are the product.

## Why this matters

Design reviews happen on populated screens. Real users meet empty accounts,
slow networks, expired sessions, and partial data — often before they meet the
happy path.

A dashboard with only a success state is not a dashboard. It's a screenshot with
an API attached. The first time the request fails, the user sees either a blank
card or a raw error, and both read as “broken.”

States are not edge cases. For a new user, **empty is the default**. On a train,
**offline is normal**. On a slow connection, **loading is most of the
experience**.

## The principle

**Design the state machine, not the screenshot. Every async surface needs a
defined state for empty, loading, partial, error, offline, and success — plus a
recovery path out of each.**

### The six states

| State | When | The user's question | The design's job |
| --- | --- | --- | --- |
| **Empty** | No data yet, or none matches | “What do I do now?” | Explain value + one action |
| **Loading** | Awaiting data | “Is it working?” | Preserve layout, show progress |
| **Partial** | Some data arrived | “Can I trust this?” | Label what's missing and when it arrived |
| **Error** | Request failed | “What happened, and can I retry?” | Say what failed, keep context, offer retry |
| **Offline** | No connection | “What still works?” | Show cached data + sync state |
| **Success** | Data present | “What does this mean?” | Show the data and the next action |

### Empty is not one state

- **First use** — no data has ever existed. Teach the value, offer the action.
- **No results** — data exists, the filter matched nothing. Offer to clear the
  filter, not to create data.
- **Cleared** — the user deleted everything. Confirm it's intentional, offer undo.

Showing “No invoices yet” with a “Create invoice” button when the user searched
for “Kestrel” is a state bug, not a copy bug.

### Loading

| Pattern | Use | Avoid |
| --- | --- | --- |
| **Skeleton** | Layout is known (table, card, feed) | Long skeletons for fast responses |
| **Spinner** | Short, unknown duration, small surface | Full-page spinners that hide context |
| **Progress bar** | Measurable progress (upload, import) | Fake progress that jumps to 90% |
| **Optimistic UI** | Action is very likely to succeed | Irreversible or money-moving actions |

- **Delay the spinner** by ~200ms. A flash of spinner is worse than no spinner.
- **Match the skeleton to the final layout.** A skeleton that doesn't fit the
  content is a layout shift with extra steps.
- Announce loading with `aria-busy="true"` and a `role="status"` message; don't
  move focus.

### Error

An error message must answer three questions:

1. **What failed?** (“We couldn't load revenue.”)
2. **Why, in human terms?** (“The connection to Stripe timed out.”)
3. **What now?** (“Retry” or “View your invoices instead.”)

Keep the user's input. Never clear a form because a request failed. Don't show
only a code or a stack trace. Log the details; show the recovery.

### Partial and stale

If 3 of 5 sources have synced, say so. Never render incomplete data as if it were
complete. Patterns:

- A banner: “2 sources still syncing · last updated 09:12.”
- Per-row status: “Pending” instead of a fake zero.
- Explicit “stale” styling for cached values, with a timestamp.
- Disable aggregate totals that depend on missing data, or label them
  “incomplete”.

### Offline

Offline is a first-class state, not an error:

- Persistent banner: “You're offline. Changes will sync when you reconnect.”
- Show cached data with a timestamp.
- Queue writes and show them as “pending sync”.
- Never silently discard a write.

### Success is a state too

- Confirm what happened (“Invoice sent”).
- State the next action (“We'll remind you in 7 days”).
- Don't over-celebrate routine actions. A confetti burst for “saved” gets old.

## Anatomy of a stateful widget

1. **Container with a stable height** — states must not jump the page.
2. **State machine** — a single source of truth (`idle | loading | empty |
   partial | error | offline | success`).
3. **Per-state content** — each with its own copy and action.
4. **Recovery** — retry, clear filters, reconnect, undo.
5. **Live region** — `role="status"` / `aria-live="polite"` for async changes.
6. **Timestamp** — when the data was fetched, especially when cached.
7. **Skeleton** — mirrors the real layout, not a generic gray box.

## Tailwind in practice

A skeleton that matches the final layout:

```html
<div aria-busy="true" aria-live="polite" class="space-y-3">
  <span class="sr-only">Loading revenue…</span>
  <div class="h-7 w-32 motion-safe:animate-pulse rounded bg-surface-muted"></div>
  <div class="flex h-32 items-end gap-2">
    <div class="h-16 flex-1 rounded-t bg-surface-muted"></div>
    <div class="h-24 flex-1 rounded-t bg-surface-muted"></div>
    <div class="h-12 flex-1 rounded-t bg-surface-muted"></div>
  </div>
</div>
```

An error with a recovery path:

```html
<div role="alert" class="rounded-card border border-danger/30 bg-danger-soft p-4">
  <p class="font-semibold text-danger">We couldn't load revenue</p>
  <p class="mt-1 text-sm text-danger">
    The connection to Stripe timed out. Your data is safe.
  </p>
  <button class="mt-3 rounded-control bg-danger px-3 py-2 text-sm font-semibold text-white">
    Retry
  </button>
</div>
```

An empty state with one action:

```html
<div class="grid place-items-center py-12 text-center">
  <h3 class="text-sm font-semibold text-ink">No revenue yet</h3>
  <p class="mt-1 max-w-xs text-sm text-ink-muted">
    Connect Stripe or add your first invoice to see revenue here.
  </p>
  <button class="mt-4 rounded-control bg-brand px-4 py-2 text-sm font-semibold text-on-brand">
    Connect Stripe
  </button>
</div>
```

## Naive vs refined

| State | Naive | Refined |
| --- | --- | --- |
| Empty | Blank table | Value explanation + one action |
| Loading | Full-page spinner, layout collapses | Layout-preserving skeleton, delayed |
| Partial | Missing data shown as zero | “2 of 5 sources syncing” + timestamp |
| Error | “Something went wrong” | What failed, why, retry, safe context |
| Offline | Same as error | Cached data + queued writes |
| Success | Numbers only | Numbers + meaning + next action |
| Recovery | Reload the page | Retry / clear filter / reconnect |
| A11y | Silent swap | `aria-busy`, `role="status"`, focus stable |

**The cost of refined:** every async surface now has six designs and a state
machine, which is real work. The payoff is that the product looks intentional on
the worst day, not just in the demo.

## Common mistakes

1. **Only designing success.** The most common state bug.
2. **Blank screen on empty.** Looks identical to broken.
3. **Full-page spinner.** Destroys context and layout.
4. **Skeleton not matching content.** Layout shift when data lands.
5. **“Something went wrong.”** Says nothing, offers nothing.
6. **Clearing input on error.** Never.
7. **Showing zero for missing data.** A lie the user will act on.
8. **No offline state.** Discards writes silently.
9. **Spinner flash on fast responses.** Delay it.
10. **No live region.** Screen-reader users never hear the state change.

## Exercise — 60 min

1. Pick one async widget (revenue, table, feed). List its states and the event
   that moves between them.
2. Design all six: empty, loading, partial, error, offline, success. Keep the
   container height fixed.
3. For each state, write the user's question and the one action that answers it.
4. Add real recovery: retry from error, clear filters from no-results, reconnect
   from offline.
5. Test with the network throttled to Slow 3G and then offline. Test with a screen
   reader. Nothing may jump or go silent.

## Self-check rubric

- [ ] All six states exist and are reachable in the demo.
- [ ] The container doesn't change height between states.
- [ ] Empty, no-results, and cleared are distinguished.
- [ ] Loading preserves layout and is announced.
- [ ] Errors name the failure and offer a recovery.
- [ ] Partial data is labeled, with a timestamp.
- [ ] Offline shows cached data and queues writes.
- [ ] Async changes are announced to assistive tech.

## Go deeper

- Nielsen Norman Group — “Skeleton Screens 101” and “Empty States”.
- *Designing Interfaces* — Tidwell, the “Progress” and “Empty” patterns.
- web.dev — “Optimistic UI” and the `aria-busy` guidance.
- Your own network tab. Throttle it and use the product for ten minutes.
