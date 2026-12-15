# Ch 36 · The professional's judgment

> Part 7 · Mastery · ~90 min · Prereq: all chapters

## Why this matters

Chapters 1–35 teach you what to consider. This chapter is about deciding — quickly,
under uncertainty, in writing, and in front of people who will disagree.

The senior/staff difference is not knowing more components. It is knowing which
constraint matters, what to leave out, and how to change your mind when the evidence
arrives.

## The model

### The design doc

```
1. Problem        — what breaks if we do nothing
2. Constraints    — scale, latency, budget, team, deadlines
3. Options        — at least two real alternatives
4. Decision       — and why, with numbers
5. Risks          — what could go wrong, and the mitigation
6. Rollout        — stages, rollback, observability
7. What would change my mind
```

One to five pages. The "what would change my mind" section is the mark of someone who
is reasoning rather than advocating.

### Options analysis

- At least two genuine alternatives. One option is a decision, not an analysis.
- Score against the constraints that *matter*, with weights stated.
- State the rejected option's merit honestly — it builds trust and catches blind spots.
- The best option is usually the one with the cheapest reversal, not the highest score.

### Running a review

- The author presents the problem and constraints first, not the solution.
- Reviewers attack assumptions, not preferences.
- Decide explicitly: accepted, accepted with conditions, or rejected — and record it.
- **Disagree and commit**: once decided, the team executes even if individuals disagree.

### Estimation under uncertainty

- Give a range, not a point.
- State assumptions and which one, if wrong, changes the design.
- Sensitivity analysis: "if DAU is 10× higher, we shard; otherwise we do not."
- Distinguish reversible (decide fast, cheap to undo) from irreversible (slow down).

### Reading a design for failure

A checklist you can apply in five minutes:

- Where is the single point of failure?
- What is unbounded (queue, retry, cache, growth)?
- What is shared across failure domains?
- What happens during a partition?
- What is the recovery path, and has it been tested?
- What does it cost to operate, and who is on call?
- What is the rollback?

### Cost and operability as review criteria

A design that is correct but unaffordable or unoperable is wrong. Ask for cost per
request, on-call load, and the runbook before approving.

### Knowing what not to build

The most senior skill:

- The feature nobody asked for.
- The service that should be a library.
- The cache that should be a query fix.
- The queue that should be a cron job.
- The rewrite that should be a refactor.
- The abstraction with one implementation.

Every one of these is a permanent cost paid for an imagined benefit.

### Interview calibration

- The bar is *depth and judgment*, not breadth of trivia.
- You will be interrupted; treat it as collaboration, not failure.
- When you are wrong, say so and re-derive — that scores higher than defending.
- Drive the conversation: state your plan, then execute it.
- Ask for the constraint you are missing.

### Staying current

- Read incident postmortems and papers, not release notes.
- Follow operators (SRE blogs, Jepsen, company engineering blogs), not influencers.
- Learn a new system by operating it, not by reading its marketing page.
- Revisit your own old designs and find what you would change.

## Numbers to hold

- Design doc 1–5 pages; review 45–60 min.
- Estimates carry ±50% unless measured.
- Most architecture decisions are reversible in under a month — treat them that way.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Speed vs quality of decision | Reversible → decide fast | Irreversible → slow down |
| Consensus vs ownership | Alignment | Velocity |
| Document vs ship | Clarity | Progress |
| Build vs buy | Control | Time to market |

## Traps

- The doc that argues for a decision already made.
- The review that is a presentation.
- The estimate with no range.
- The design with no rollback.
- The service that exists because a team wanted one.
- Optimising the constraint that is not binding.

## Build

Write a full design doc for a real decision you face: problem, constraints, three options
with a scoring table, decision, risks, rollout, and "what would change my mind." Get it
reviewed by someone who will disagree. Then record what the review changed.

---

## Grill bank

### Round 1 · Recall

**1. What are the seven sections of a design doc?**

<details><summary>Answer</summary>

Problem, constraints, options, decision, risks, rollout, and "what would change my mind."
The last one is the differentiator: it shows the reasoning is falsifiable, not advocacy.
</details>

**2. Why must an options analysis have at least two real alternatives?**

<details><summary>Answer</summary>

Because one option is a decision, not an analysis. The value of the second option is that it
forces you to articulate the trade-off — and it often reveals that the "obvious" choice is
not the cheapest to reverse.
</details>

**3. What is "disagree and commit"?**

<details><summary>Answer</summary>

Once a decision is made and recorded, the team executes it fully even if individuals
disagree. It prevents passive-aggressive non-compliance and re-litigation. The disagreement
is captured in the doc, not in the delivery.
</details>

**4. Why is reversibility the main filter for decision speed?**

<details><summary>Answer</summary>

Because most decisions can be undone in weeks at low cost, so spending months deciding is
worse than deciding fast and reversing. Irreversible decisions (data deletion, public API
contracts, security models) deserve the slow path.
</details>

**5. What are the first three questions when reading a design for failure?**

<details><summary>Answer</summary>

Where is the single point of failure, what is unbounded, and what is shared across failure
domains. Then: what happens during a partition, and has the recovery path been tested.
</details>

### Round 2 · Apply

**6. Write the outline of a design doc for a decision you face now.**

<details><summary>Answer</summary>

For example "move analytics off the primary": problem (dashboard queries degrade OLTP),
constraints (budget, 15-min freshness), options (read replica, separate OLAP store, precomputed
aggregates), decision (replica now, OLAP when scan volume justifies), risks (replica lag,
cost), rollout (shadow reads, then cut over), and what would change my mind (real-time
requirement or a 10× scan volume).
</details>

**7. A staff engineer says your design is over-engineered. How do you respond?**

<details><summary>Answer</summary>

Ask which part and what it costs. Then either show the constraint that requires it, or concede
and simplify. "Over-engineered" is usually a claim that complexity exceeds the measured need —
so bring the measurement or accept the cut. Defensiveness loses the argument.
</details>

**8. Which assumption in your last design, if wrong, would have changed everything?**

<details><summary>Answer</summary>

A good answer names a *sensitivity*: e.g. "I assumed 10:1 read:write; at 1:1 the cache-first
design inverts and I would shard the write path." The point is to show you know which number
is load-bearing.
</details>

**9. How do you decide build vs buy, with a number?**

<details><summary>Answer</summary>

Compare total cost of ownership over 3 years: build (engineers × months × loaded cost +
on-call + maintenance) vs buy (license + integration + exit cost). If the differentiator is
not core to the business, buy. If the vendor's roadmap or pricing is a strategic risk, build.
</details>

**10. What is the last thing you chose not to build, and why was that right?**

<details><summary>Answer</summary>

The strongest answers are specific: "a separate search service — Postgres full-text met the
need at our volume, and adding Elasticsearch would have added a system, a consistency model,
and an on-call rotation for a query we ran 200 times a day."
</details>

### Round 3 · Break

**11. Mid-review, someone proves a core assumption wrong. What do you do?**

<details><summary>Answer</summary>

Stop advocating. Restate the corrected assumption, say what it changes, and re-derive the
decision in the room. If it invalidates the design, say so and propose the next step (a spike,
a smaller option). Recovering cleanly is the skill; pretending the assumption still holds is
the failure.
</details>

**12. Your design is approved, but the team lacks the skills to operate it. What now?**

<details><summary>Answer</summary>

That is a constraint you missed. Options: simplify to something the team can operate, invest in
training and a platform team, or buy a managed service. Shipping a system nobody can run at
3 a.m. is a design failure, not an execution one.
</details>

**13. A postmortem action item is "be more careful." What do you do?**

<details><summary>Answer</summary>

Reject it as an action. Replace with a system change: a guardrail, a check, an automated test,
a permission change, or a runbook. "Be more careful" has no owner, no verification, and no
mechanism — it is a wish.
</details>

### Round 4 · Defend

**14. "Why should we trust your judgment over the team's?"**

<details><summary>Answer</summary>

You should not — trust the evidence. My job is to make the reasoning explicit: constraints,
options, numbers, and what would change my mind. If the team has a better argument against
those, we should take it. The doc exists so the decision is reviewable, not personal.
</details>

**15. "You've been wrong before — why should we follow this design?"**

<details><summary>Answer</summary>

Because being wrong in public, with a documented reversal, is how judgment is built. I can tell
you what I got wrong and what I changed. A designer with no record of being wrong is either
not deciding or not measuring.
</details>
