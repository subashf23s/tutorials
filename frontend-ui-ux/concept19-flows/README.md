# 19 · Flows

> A screen is a decision. A flow is a promise about how several decisions fit
> together.

## Why this matters

Most “UI problems” are actually flow problems. The button is fine; there was no
way back. The form is fine; it asked for something the user couldn't know yet.
The empty state is fine; it was the only thing between the user and their first
success.

Flows are where UX happens, because users experience the product **over time**.
A beautiful screen that leads to a dead end is a failed flow. A plain screen that
always offers the next step is a successful one.

This chapter is deliberately low-fidelity. Wireframe the flow in HTML before you
style anything. Structure is cheap to change; pixels are not.

## The principle

**Start from the job, write the happy path in the fewest steps, then design every
exit before you design the visuals.**

### Start from the job

A flow exists to complete a job. Write it in one sentence:

> When I **receive an invoice**, I want to **pay it in under a minute**, so I can
> **stop thinking about it**.

If you can't write that sentence, the flow has no success condition.

### The happy path first

1. **Entry** — where does the user come from, and what do they already know?
2. **Intent** — the one thing this flow accomplishes.
3. **Steps** — each screen has **one job**. If a screen has two jobs, it's two
   screens (or one job too many).
4. **Decision points** — every branch needs a default and a visible alternative.
5. **Success** — what “done” looks like, and what happens next.
6. **Exits** — back, skip, save, cancel. All of them, not just the happy one.
7. **Failures** — empty, error, timeout, offline. Where does the user land?

### The rules of a short flow

| Rule | Test |
| --- | --- |
| **One job per screen** | Can you name the screen's job in four words? |
| **Progress is visible** | Does the user know how many steps remain? |
| **Every step is reversible** | Is there a back action that doesn't lose data? |
| **Optional means skippable** | Is there a visible skip for anything not required? |
| **No dead ends** | Does every screen have a next action and an exit? |
| **Time-to-value is short** | How many steps before the user gets something useful? |
| **Permissions in context** | Is the OS prompt tied to the moment it's needed? |

Aim for **3–7 steps** to first value. Nine is a wall; three is often enough.

### Onboarding is not a tour

A tour explains the product. Onboarding delivers the first win. Prefer:

- A **real task** the user completes (create the first project, send the first
  invoice).
- **Progressive disclosure** — teach the next thing when it's relevant.
- **Sensible defaults**, not a settings questionnaire.
- **Skip** for anything that isn't required to reach value.

### Wireframe in HTML

For a code-first designer, HTML is the fastest wireframing tool:

1. Semantic structure first — headings, forms, lists, buttons.
2. Real labels and real content lengths. Lorem ipsum hides layout bugs.
3. Grayscale only. If hierarchy doesn't work without color, it doesn't work.
4. Clickable `Next`/`Back` with ten lines of JS.
5. Test it at 320px and with the keyboard before adding a single shadow.

A flow map (boxes and arrows) is useful for the plan; a clickable HTML flow is
useful for the **test**. Do both, in that order.

## Anatomy of a flow

1. **Job statement** — who, when, want, so that.
2. **Entry point** — the user's context and prior knowledge.
3. **Step list** — each with one job and a required/optional label.
4. **Progress model** — steps, bar, or none (for a single screen).
5. **Primary action per step** — one, always.
6. **Secondary actions** — back, skip, save for later.
7. **Exit map** — cancel, close, sign out, “do this later”.
8. **Failure map** — what can fail, where the user lands, how they recover.
9. **Success screen** — confirmation and the next step.

## Tailwind in practice

A phone frame with a stable height (so steps don't jump):

```html
<div class="mx-auto flex min-h-[28rem] w-full max-w-xs flex-col rounded-[2rem] border border-border bg-surface shadow-pop">
  <header class="flex items-center justify-between border-b border-border p-3">
    <button aria-label="Back" class="rounded-control p-2 hover:bg-surface-muted">←</button>
    <span class="text-xs text-ink-muted">Step 2 of 5</span>
  </header>
  <div class="flex-1 p-5">…one job…</div>
</div>
```

One primary action, plus a visible skip:

```html
<div class="mt-6 flex items-center justify-between gap-3">
  <button class="text-sm font-semibold text-ink-muted hover:text-ink">Skip for now</button>
  <button class="rounded-control bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand">
    Continue
  </button>
</div>
```

An `aria-live` announcement for step changes:

```html
<p class="sr-only" aria-live="polite" id="flow-status">Step 2 of 5: Name your workspace</p>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Length | 9 required steps | 5 steps, 3 to first value |
| Progress | “Step 1 of 9”, then nothing | Visible bar and count on every step |
| Back | Missing | Present from step 2, preserves input |
| Skip | None | Every optional step is skippable |
| Fields | 11 before any value | 1 per step, only what's needed now |
| Dead ends | “Verify email” with no resend | Resend + change email |
| Success | Drops to an empty dashboard | Names the first action |
| Permissions | Notifications asked on step 1 | Asked when notifications are useful |

**The cost of refined:** more screens to build and maintain, and some users do
want to enter everything up front. Offer a “full setup” path, but don't make it
the only one.

## Common mistakes

1. **No way back.** The most common flow bug.
2. **Skipping the skip.** If a step is optional, let the user prove it.
3. **Asking for tomorrow's data today.** Team size, phone, company — later.
4. **One giant form.** Chunk it; keep chunks meaningful.
5. **Nine-step onboarding before value.** Time-to-value is the metric.
6. **A tour instead of a task.** Tours are forgotten; completed tasks are not.
7. **Success with no next step.** “Done” is not a destination.
8. **Dead ends on failure.** Every error needs an exit and a retry.
9. **Permission prompts out of context.** Ask at the moment of need.
10. **Wireframing in hi-fi.** You'll defend pixels instead of structure.

## Exercise — 45 min

1. Write the job statement for the naive flow. What is the user actually trying
   to do, and how many steps does the current flow take to let them do it?
2. Draw the flow map. Mark every dead end, every missing back, and every optional
   field that is marked required.
3. Cut it to five steps with one job each. Name the job of every screen in four
   words.
4. Build the clickable HTML wireframe: grayscale, real labels, Next/Back/Skip,
   and an `aria-live` step announcement.
5. Test at 320px and with the keyboard. Then test the failure path (empty input,
   reload mid-flow).

## Self-check rubric

- [ ] The flow has a one-sentence job statement and a defined success.
- [ ] Every screen has exactly one job and one primary action.
- [ ] Back works and preserves what the user entered.
- [ ] Optional steps are visibly skippable.
- [ ] There are no dead ends on success or failure.
- [ ] Progress is visible and accurate.
- [ ] The wireframe works in grayscale at 320px.

## Go deeper

- *Competing Against Luck* — Clayton Christensen, on jobs to be done.
- *Sprint* — Jake Knapp. The flow map and storyboard exercises.
- *Designing for the Digital Age* — Kim Goodwin. Scenarios and flow diagrams.
- Nielsen Norman Group — “Onboarding: The Complete Guide” and “Wizard Design”.
