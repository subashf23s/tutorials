# 24 · Case study

> A portfolio is not a gallery of screens. It's evidence that you can find a
> problem, choose a response, and defend the trade.

## Why this matters

Anyone can show a polished screen. The scarce signal is **judgment**: why this
screen, for this user, under this constraint, and what happened after. A hiring
manager, a design partner, or a staff engineer is not asking “can you make it
look good?” They're asking “can I trust you with an ambiguous problem?”

A case study is that trust, written down. It is also the last chapter of this
course for a reason: it forces you to use everything — research, flow, states,
accessibility, tokens, motion, critique — on one artifact instead of twenty
exercises.

## The principle

**Pick one real problem. State the constraint. Show two or three decisions with
their alternatives and costs. Report what changed, honestly, including what you
can't attribute. End with what you'd do next.**

### Pick a domain, not a dribbble shot

The best case study is narrow and complete:

- **One flow**, end to end: onboarding, checkout, an import, a dashboard's first
  run.
- **One user** with a real job, not “users” in general.
- **One constraint** that makes it interesting: a deadline, a legacy API, a
  brand system, no researcher, a regulated industry.
- **One measurable question**: activation, time-to-value, error rate, support
  volume.

Narrow beats broad. “Redesigned the whole app” is unauditable. “Cut invoice setup
from nine steps to five” is a claim someone can check.

### The shape

1. **Headline** — the outcome as a claim. (“Cutting invoice setup from nine steps
   to five.”)
2. **Context** — product, user, and the business goal in three sentences.
3. **Problem** — the evidence: funnel, sessions, tickets, heuristics. Quantify
   what you can; label what you can't.
4. **Constraints** — time, team, tech, brand, compliance. Constraints make the
   decisions legible.
5. **Process** — what you did, briefly. A flow map, a wireframe, a failed attempt.
6. **Decisions** — two or three, each with alternatives and trade-offs. This is
   the heart.
7. **Result** — before/after, same size, plus numbers with sources and caveats.
8. **Reflection** — what you'd do differently, and what you'd test next.

### Decisions are the portfolio

A decision card has four fields:

| Field | Question it answers |
| --- | --- |
| **Choice** | What did you do? |
| **Alternatives** | What else was on the table? |
| **Why** | Which evidence or principle broke the tie? |
| **Cost** | What did you give up, and who pays for it? |

If every decision was obvious, there was no design work. If no decision has a
cost, you're describing a mockup, not a project.

### Evidence and honesty

- **Show the source.** “12 moderated sessions, Oct 2026” beats “user research”.
- **Separate observation from interpretation.** “4 of 12 abandoned at step 2”
  then “we think the password rule was the cause”.
- **Name confounders.** “We also shipped templates the same month, so some of the
  lift isn't ours.”
- **Don't invent precision.** “About 15% better” is more credible than
  “14.7% better” from an n of 12.
- **Show a failure.** A rejected direction with a reason is the strongest signal
  of judgment you can include.

### Craft still matters

Process doesn't excuse sloppy artifacts. Include:

- Before/after at **identical viewport and content**, so the diff is real.
- One or two **detail shots**: focus states, empty state, mobile, dark mode.
- The **design system** you used, in tokens, not a color swatch pile.
- A **prototype or live demo** where possible. Code is your advantage; link it.

### Write for scanning

- Headline as a claim; sections as answers.
- Short paragraphs, bold the takeaway, one idea per block.
- A metric table beats a metric paragraph.
- Alt text on every image. Your accessibility chapter applies to your portfolio.
- One page for the overview, a deeper page for the detail. Don't make the reader
  scroll a novel to find the outcome.

## Anatomy of a case study

1. **Claim** — the outcome, in the title.
2. **Context** — product, user, goal.
3. **Evidence** — the problem, quantified or clearly labeled.
4. **Constraints** — the walls you worked inside.
5. **Process** — one flow map, one artifact, one failure.
6. **Decisions** — 2–3 cards with cost.
7. **Result** — before/after plus honest numbers.
8. **Reflection** — what you'd change, what's next.
9. **Links** — live demo, code, and a way to contact you.

## Tailwind in practice

A decision card with the cost kept visible:

```html
<article class="rounded-card border border-border bg-surface p-5">
  <p class="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Decision 2</p>
  <h3 class="mt-1 text-base font-semibold text-ink">One field per screen</h3>
  <dl class="mt-3 space-y-2 text-sm">
    <div><dt class="font-medium text-ink">Alternatives</dt><dd class="text-ink-muted">One long form; three grouped screens.</dd></div>
    <div><dt class="font-medium text-ink">Why</dt><dd class="text-ink-muted">Step 2 abandonment halved when the password rule moved to submit-time.</dd></div>
    <div><dt class="font-medium text-ink">Cost</dt><dd class="text-ink-muted">More screens to build and maintain.</dd></div>
  </dl>
</article>
```

A before/after at identical size:

```html
<div class="grid gap-4 sm:grid-cols-2">
  <figure>
    <div class="aspect-[4/3] overflow-hidden rounded-card border border-border bg-surface-muted">…</div>
    <figcaption class="mt-2 text-xs text-ink-subtle">Before · 9 steps · 11 fields</figcaption>
  </figure>
  <figure>
    <div class="aspect-[4/3] overflow-hidden rounded-card border border-success/30 bg-success-soft">…</div>
    <figcaption class="mt-2 text-xs text-success">After · 5 steps · 1 field per step</figcaption>
  </figure>
</div>
```

A metric row that carries its caveat:

```html
<dl class="grid grid-cols-3 gap-3">
  <div class="rounded-card border border-border bg-surface p-3">
    <dt class="text-xs text-ink-muted">Activation</dt>
    <dd class="mt-1 text-lg font-semibold tabular-nums text-ink">41% → 58%</dd>
  </div>
</dl>
<p class="mt-2 text-xs text-ink-subtle">12 moderated sessions + product analytics; not a controlled experiment.</p>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Title | “Onboarding Redesign” | “Cutting invoice setup from nine steps to five” |
| Problem | “The UX was bad” | Funnel + sessions + the specific drop |
| Constraints | Absent | Time, team, tech, brand named |
| Process | Screenshots only | One flow map, one failure, one diff |
| Decisions | “I made it cleaner” | Choice, alternatives, why, cost |
| Metrics | “Users loved it” | Numbers, source, caveat |
| Reflection | None | What you'd do differently |
| Next step | “Thanks for reading” | A test, a link, a contact |

**The cost of refined:** it exposes your reasoning to disagreement and takes
longer to write than a screenshot gallery. That exposure is the point — it's what
makes the work trustworthy.

## Common mistakes

1. **Screenshot gallery.** Pretty, unevidenced, forgettable.
2. **No constraint.** If anything was possible, nothing was designed.
3. **Decisions without alternatives.** Reads as inevitability, not judgment.
4. **Metrics without a source.** Or with invented precision.
5. **Hiding the failure.** Removes the strongest evidence of judgment.
6. **Before/after at different sizes.** The diff isn't real.
7. **Starting with the process.** Lead with the problem and the claim.
8. **Walls of text.** Nobody reads a case study; they scan it.
9. **No reflection.** Signals you stopped thinking at handoff.
10. **Inaccessible portfolio.** The chapter 21 checklist applies to you.

## Exercise — one focused session

1. Pick one flow you built in this course, or a real product you use.
2. Write the headline as a claim with a number or a concrete change.
3. Collect the evidence: what breaks, for whom, how often. Label anything you're
   estimating.
4. Write down three constraints that shaped the work.
5. Write two decision cards with alternatives and costs.
6. Build the after version to production quality: all states, keyboard support,
   responsive, tokens.
7. Capture before/after at identical size, plus one detail shot.
8. Write the one-pager: claim, context, evidence, constraints, decisions, result,
   reflection, next step. Then cut it by a third.

## Self-check rubric

- [ ] The title is a claim, not a label.
- [ ] The user, goal, and constraint fit in three sentences.
- [ ] The problem is evidenced or explicitly labeled as a hypothesis.
- [ ] Two or three decisions show alternatives and a real cost.
- [ ] One rejected direction appears, with the reason.
- [ ] Before/after are identical in size and content.
- [ ] Metrics have a source and an honest caveat.
- [ ] The reflection names what you'd do differently.
- [ ] The page is scannable and accessible (alt text, contrast, keyboard).
- [ ] There is a live demo or code link and a clear next step.

## Go deeper

- *Building a StoryBrand* — Donald Miller, for the claim-first structure (read
  critically; it's marketing, not research).
- *Articulating Design Decisions* — Tom Greever, for the decision-card language.
- *Writing for Designers* — Scott Kubie. Short, practical, good on cutting.
- Nielsen Norman Group — “Portfolio and Case Study Guidance for UX Professionals”.
- Study three case studies you admire and copy their **structure**, never their
  claims. Then write yours with your own numbers.
