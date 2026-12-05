# 23 · Critique

> “I don't like it” is the start of a conversation, not the end of one.

## Why this matters

You will review your own work constantly and other people's work eventually.
Without a method, critique collapses into taste: whoever speaks last or loudest
wins, and the team ships the change that was easiest to argue rather than the one
that helps users.

A method also protects you. When you can say *what* is wrong, *for whom*, *with
what evidence*, and *what it costs to fix*, feedback stops being a verdict on
your worth and becomes a work item.

This chapter is the bridge between “I made a screen” and “I can defend a screen.”
That is exactly what a portfolio review, a design partner, and a staff engineer
are all testing.

## The principle

**Separate observation from judgment, tie every finding to a user goal, rank by
impact and evidence per unit of effort, and present the result as decisions with
trade-offs.**

### The four-pass method

1. **Describe** — What is on the screen? Say it without adjectives. “The primary
   action is disabled and there is no explanation.” Not “the button is bad.”
2. **Evaluate** — Against what? Use a fixed lens so the review is repeatable:
   - The user's job and the flow's success condition (chapter 19).
   - Nielsen's heuristics and known laws (chapter 18).
   - States and recovery (chapter 20).
   - Accessibility and semantics (chapter 21).
   - Visual hierarchy, tokens, and craft (parts 2–4).
3. **Diagnose** — Why does it fail? Name the mechanism: missing feedback, hidden
   cost, recognition over recall, a false affordance.
4. **Prescribe** — The smallest fix that addresses the mechanism, plus its cost
   and its trade-off.

### Rank by impact, not by ease

For each finding, score:

- **Impact** — how many users, how often, how bad. 1–5.
- **Confidence** — how sure are you, from evidence? 1–5.
- **Effort** — S / M / L.

Priority ≈ `(impact × confidence) / effort`. A cheap fix for a frequent, painful
problem outranks an elegant fix for a rare one. Say the score out loud; it makes
disagreement specific (“I'd put confidence at 2 — we haven't watched anyone use
this”).

### Write the rationale, not the opinion

| Weak | Strong |
| --- | --- |
| “The form feels long.” | “Eleven required fields before any value; 4 of 12 session participants abandoned at this step.” |
| “Make the button pop.” | “The primary action is the same weight as Cancel, so the eye has no entry point.” |
| “Users won't understand.” | “The label says ‘Tender’; participants called it ‘payment method’ in 5 of 6 sessions.” |
| “It looks dated.” | “Three radii, two shadow styles, and four grays for one card; the token set defines one of each.” |
| “We should redesign it.” | “Replace step 3 with a single optional field; keep the rest.” |

### Diffs, not redesigns

A critique that ends in “rebuild it” is not actionable. Prefer the **smallest
diff that tests the hypothesis**:

- Change one variable per iteration so you learn something.
- Keep the parts that work; call them out so they don't get “fixed.”
- Show before/after side by side, same viewport, same content.
- State what you expect to change and how you'll know.

### The review conversation

1. **Restate the goal** — “This flow exists so a new user can send an invoice.”
2. **Ask before telling** — “What were you optimizing for here?”
3. **Lead with what works** — specific, not flattery.
4. **One finding at a time** — observation, mechanism, fix, cost.
5. **Separate blockers from polish** — don't let a 2px radius derail a flow bug.
6. **Agree on the next test**, not on who is right.

### Writing it up for a portfolio

A case study is a critique of your own work with the evidence included:

- The problem and the constraint (not just the outcome).
- Two or three decisions, each with alternatives and a trade-off.
- What you measured, and what you'd do differently.
- The final artifact, at a size where the craft is visible.

## Anatomy of a critique

1. **Goal and context** — the job, the user, the constraint.
2. **Scope** — what was reviewed, at which viewport and state.
3. **Findings** — numbered, each with observation → mechanism → evidence.
4. **Ranking** — impact × confidence / effort, visible.
5. **Fix list** — smallest diffs, in order, with owners.
6. **Trade-offs** — what each fix costs, and what you chose not to fix.
7. **Open questions** — what still needs testing, and how.

## Tailwind in practice

A severity chip that carries text, not just color:

```html
<span class="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger">
  <span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
  Blocker
</span>
```

A before/after diff block:

```html
<div class="grid gap-4 sm:grid-cols-2">
  <div class="rounded-card border border-border bg-surface p-4">
    <p class="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Before</p>
    <p class="mt-2 text-sm text-ink-muted">9 steps · no back · 11 fields</p>
  </div>
  <div class="rounded-card border border-success/30 bg-success-soft p-4">
    <p class="text-xs font-semibold uppercase tracking-wider text-success">After</p>
    <p class="mt-2 text-sm text-success">5 steps · back · 1 field per step</p>
  </div>
</div>
```

A finding row with a rank:

```html
<li class="flex gap-3 rounded-card border border-border bg-surface p-4">
  <span class="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted font-mono text-xs text-ink-muted">1</span>
  <div>
    <p class="text-sm font-semibold text-ink">No way back from step 2</p>
    <p class="mt-1 text-sm text-ink-muted">Mechanism: user control. Fix: real back that preserves input. Effort: S.</p>
  </div>
</li>
```

## Naive vs refined

| Decision | Naive critique | Refined critique |
| --- | --- | --- |
| Language | “This feels off” | Observation → mechanism → evidence |
| Lens | Personal taste | Fixed rubric, stated up front |
| Ranking | Order of complaint | Impact × confidence / effort |
| Scope | “Redesign it” | Smallest diff that tests the hypothesis |
| Evidence | None | Sessions, analytics, heuristics |
| Trade-offs | Ignored | Named, including what you won't fix |
| Tone | Verdict on the designer | Work item on the product |
| Output | A meeting | A ranked list with owners |

**The cost of refined:** it takes longer to write, it commits you to a position
you can be wrong about, and it surfaces trade-offs that a vague opinion can hide.
That is the point.

## Common mistakes

1. **Taste as evidence.** “I don't like blue” is not a finding.
2. **Fixing the mockup, not the mechanism.** New colors on a dead-end flow.
3. **Ranking by ease.** The cheap irrelevant fix wins.
4. **No scope.** Reviewing every state at once, well at none.
5. **Silent trade-offs.** Every fix costs something; say what.
6. **Redesign by default.** Discards what worked and resets learning.
7. **Feedback without a goal.** You can't judge a flow without its success condition.
8. **One blob of notes.** No numbering, no owner, no next action.
9. **Personal language.** “You always…” instead of “this screen does…”.
10. **Stopping at the list.** A critique isn't done until something is tested.

## Exercise — 90 min

1. Pick one of your earlier chapters (09–22). Set the goal and scope: viewport,
   state, and user.
2. Run the four passes. Write at least eight findings as observation → mechanism
   → evidence. No adjectives in the observation.
3. Score impact, confidence, and effort. Sort. Cut everything below the top five.
4. For each of the top five, write the smallest diff and its trade-off.
5. Build the top two diffs in place. Screenshot before/after at the same size.
6. Write the review up in the case-study shape: goal, findings, decisions,
   trade-offs, what you'd test next.

## Self-check rubric

- [ ] The goal and scope are stated before any finding.
- [ ] Every finding names a mechanism, not a preference.
- [ ] Evidence is cited or explicitly marked as a hypothesis.
- [ ] Findings are ranked by impact and confidence per effort.
- [ ] Each fix is the smallest diff that tests the hypothesis.
- [ ] Trade-offs and what you won't fix are written down.
- [ ] Before/after are shown at identical size and content.
- [ ] The write-up ends with the next test, not a bow.

## Go deeper

- *Discussing Design* — Adam Connor and Aaron Irizarry. The critique method.
- *Articulating Design Decisions* — Tom Greever. Explaining choices to stakeholders.
- Julie Zhuo — “How to Give Design Feedback” and the ladder of abstraction.
- Nielsen Norman Group — “Design Critiques: Encourage a Positive Culture”.
- *Writing for Designers* — Scott Kubie, for the portfolio write-up.
