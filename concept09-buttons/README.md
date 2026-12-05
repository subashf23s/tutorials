# 09 · Buttons

> A button is a promise about what happens next. Ambiguity is a bug.

## Why this matters

Buttons are where intent becomes action. When three buttons look equally
important, the user pauses — and a pause at the moment of commitment is where
conversions die.

The other half of the job is **states**. A button that has no hover feedback, no
visible focus ring, and no disabled style is not "minimal." It's untested. Every
one of those states will happen to a real user, and each one is a chance to make
the interface feel broken.

## The principle

**Rank the actions first. Then design every state.**

One primary action per view. Everything else is secondary, tertiary, or
destructive. If you can't decide which is primary, the screen has no job.

### The four levels

| Level | Visual treatment | Use for |
| --- | --- | --- |
| **Primary** | Solid, high contrast, brand color | The one thing you want users to do |
| **Secondary** | Outline or tonal fill | A valid alternative ("Save draft") |
| **Tertiary / ghost** | Text only, no border | Low-stakes navigation ("Cancel") |
| **Destructive** | Red, often tonal until hover | Irreversible actions |

Destructive actions should be **spatially separated** from the primary action.
Side-by-side "Publish" and "Delete" is a misclick waiting to happen.

### The seven states

Every interactive element needs these designed, not just the default:

1. **Default** — resting.
2. **Hover** — only on pointer devices.
3. **Active / pressed** — the moment of click. A 1px translate or a darker fill.
4. **Focus-visible** — keyboard focus. 2px ring, 2px offset, visible on every
   background.
5. **Disabled** — lower contrast, `cursor-not-allowed`, and a reason nearby if the
   reason isn't obvious.
6. **Loading** — spinner plus a stable width; the button must not resize.
7. **Selected** — for toggles and segmented controls.

### Labels

- **Verb + object.** "Create invoice", not "Submit".
- **No "OK".** OK to what?
- **No "Click here".** Link text should survive being read alone.
- **Destructive verb matches the consequence.** "Delete invoice", not "Yes".

### Semantics first

A `<button>` does something on this page. An `<a>` goes somewhere (a URL). Don't
style a link like a button if it navigates, and never make a `<div>` clickable
without a role, tabindex, and keyboard handling.

Icon-only buttons need `aria-label`. Loading buttons need `aria-busy`. Toggle
buttons need `aria-pressed`.

## Anatomy of a button

1. **Min hit area** — 44×44px, from padding, not a fixed height.
2. **Padding** — horizontal > vertical (`px-4 py-2.5` feels balanced).
3. **Radius** — one value across the system.
4. **Label** — `text-sm font-semibold`, no wrapping.
5. **Icon** — optional, `size-4`, gap-2, `aria-hidden`.
6. **Focus ring** — `focus-visible:outline-2 outline-offset-2`.
7. **Disabled state** — reduced contrast, no hover.
8. **Loading** — spinner replaces or precedes the label, width preserved.

## Tailwind in practice

The four levels, sharing one shape:

```html
<!-- primary -->
<button class="rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white
               transition-colors hover:bg-neutral-700 active:bg-neutral-800
               focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900
               disabled:cursor-not-allowed disabled:opacity-50">
  Publish invoice
</button>

<!-- secondary -->
<button class="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800
               hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2">
  Save draft
</button>

<!-- ghost -->
<button class="rounded-lg px-4 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
  Cancel
</button>

<!-- destructive -->
<button class="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
  Delete invoice
</button>
```

A loading state that doesn't reflow:

```html
<button class="relative min-w-[9rem] ..." aria-busy="true" disabled>
  <span class="invisible">Publish invoice</span>
  <span class="absolute inset-0 grid place-items-center">
    <svg class="size-4 animate-spin" ...></svg>
  </span>
</button>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Hierarchy | Four identical blue buttons | One primary, one secondary, one ghost, one separated destructive |
| Size | ~24px tall | ≥44px hit area |
| Focus | Outline removed | 2px offset ring, visible on all surfaces |
| Disabled | Looks like primary, unclickable | Reduced contrast + cursor + explanation |
| Destructive | Next to primary, same style | Separated, red, explicit verb |
| Loading | Label disappears, width jumps | Spinner + preserved width |
| Label | "Submit" | "Publish invoice" |

**The cost of refined:** more variants means more decisions per screen and more
CSS to maintain. That's why chapter 15 exists — but the decision has to be made
before it can be systematized.

## Common mistakes

1. **More than one primary action.** Nothing leads.
2. **Removing the focus outline.** The single most common accessibility bug in
   button styling.
3. **Low-contrast disabled text.** Disabled still has to be *readable*; it just
   shouldn't look actionable.
4. **Fixed-width buttons.** "Save" → "Saving…" resizes the layout.
5. **Destructive actions using only color.** Add the verb and, where possible,
   a confirmation.
6. **Tiny targets.** 24px icon buttons with no padding.
7. **Link styled as a button (or vice versa).** Breaks expectations and often
   breaks keyboard behavior.

## Exercise — 45 min

1. In the naive panel, list each button and assign it a level. Two of them are
   competing for primary — decide which wins and justify it in a comment.
2. Rebuild the action bar: primary, secondary, ghost, destructive separated.
3. Design all seven states for the primary button. Hover and focus must be
   distinguishable.
4. Make the destructive button require a second click ("Delete" → "Confirm
   delete") and keep its width stable.
5. Tab through the page. Every focus ring must be visible.

## Self-check rubric

- [ ] Exactly one primary action is visible.
- [ ] Every button is at least 44px tall.
- [ ] Focus-visible is visible on light and dark backgrounds.
- [ ] Disabled and loading states exist and don't shift layout.
- [ ] Labels are verb + object; no "OK" or "Submit".

## Go deeper

- *Refactoring UI* — Chapter 8, "Creating depth" (for hover/press affordance).
- ARIA Authoring Practices — Button pattern (for `aria-pressed`, `aria-busy`,
  and keyboard expectations).
