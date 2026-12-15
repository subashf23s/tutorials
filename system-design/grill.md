# The grill protocol

A grill is a live, adversarial design review of one chapter. Its purpose is to find
the edge of what you actually know — quickly, and without the politeness that lets
bad reasoning survive. Everything below is the contract.

---

## Session format

Say: `grill me on ch09` (optionally `easy`, `normal`, `brutal`).

I then run four rounds. I do not show you the answers. I do not move on because you
looked confident. I move on when your answer holds or breaks.

### Round 1 — Recall (2–4 min)

Rapid, factual. Definitions, defaults, numbers, orderings.

> "What does R + W > N buy you, precisely?"
> "What is the default replication factor in Kafka, and why?"
> "Give me the p99 for a cross-region call."

Purpose: separate *familiar* from *known*. If you stall here, the chapter is not
learned and the grill ends early with a reading assignment. That is a valid,
useful outcome.

### Round 2 — Apply (5–10 min)

A constrained design or calculation using the chapter's idea.

> "Design a rate limiter for 50k rps across 12 nodes with a 1-second window and no
> shared clock. What is your error bound?"
> "You have 2 TB of data and 64 GB of RAM per node. Sketch the index layout."

Purpose: can you operate the concept, or only recite it?

### Round 3 — Break (5–10 min)

I take your design and kill something.

> "The leader dies mid-write. Walk me through what the client sees."
> "Your cache hit rate drops from 95% to 60%. What happens to the database, and in
> what order does it fail?"
> "Network partitions the cluster in half. Both halves think they are primary."

Purpose: do you know the failure modes, or just the happy path? **This round is
where most people fail, and it is the round that matters.**

### Round 4 — Defend (3–5 min)

I argue for the option you rejected. You must either hold your position with
evidence or concede with a stated condition.

> "Why not just use Postgres for this? You've added three systems."
> "Your SLO says 99.99%. Your dependency is 99.9%. Reconcile that."

Purpose: seniority is the ability to defend a trade-off under pressure without
becoming defensive.

---

## Scoring rubric

I score each round 0–3. A chapter is "clean" at **10+/12**, and Round 3 must be
≥ 2 — a design that works only when nothing fails is not a design.

| Score | Meaning |
| --- | --- |
| 0 | Could not answer, or answered a different question |
| 1 | Correct vocabulary, no mechanism — "it uses quorum" without saying what that guarantees |
| 2 | Correct and usable, missing an edge case or a number |
| 3 | Correct, quantified, names the failure mode and the cost |

I record the score and the specific gap in `log/chNN.md`.

---

## What a 3-point answer looks like

**Question:** "Why not make every replica strongly consistent?"

**1-point answer:** "It's slower."

**3-point answer:** "Strong consistency requires a quorum round trip on every write,
so you pay a cross-AZ RTT — about 1–2 ms in-region, 100 ms cross-region — and you
lose availability during a partition, because the minority cannot serve. For a
product where a stale read is invisible (a like count), that is a bad trade: I'd
use async replicas and accept bounded staleness. For money movement or inventory
decrement, the stale read is a correctness bug that costs more than the latency, so
I'd pay it. The decision is: what does a stale read cost the user, and is that less
than the RTT?"

Notice the shape: **mechanism → number → failure → decision rule.** That is the
answer shape I am training you into.

---

## The difficulty ladder

| Level | Rounds | Follow-ups | Hints |
| --- | --- | --- | --- |
| `easy` | 1–2 | none | generous |
| `normal` | 1–3 | one per answer | one per round |
| `brutal` | 1–4 | every answer, until it breaks | none |

In `brutal`, I will also ask the question behind the question — the one that tests
whether you understand *why* the default exists.

---

## Rules I hold you to

1. **Numbers or silence.** "Fast" is not an answer. "~100 µs from SSD, so 10k reads
   per second per core" is.
2. **Name the failure.** Every added component is a new failure mode. If you cannot
   name it, you do not understand the component.
3. **One trade-off per decision.** State what you gave up. If nothing was given up,
   you have not made a decision.
4. **No appeals to authority.** "Netflix does it" is not a reason. Why does it work
   *for their constraints*, and do you share them?
5. **Say "I don't know" early.** It costs one point. Bluffing costs the chapter,
   because I will follow the bluff until it collapses and you will not know which
   part was wrong.

---

## Anti-patterns I will call out

| Anti-pattern | What it sounds like | Why it fails |
| --- | --- | --- |
| **Cargo cult** | "Add Kafka, add Redis, add a queue" | Components without a job are just failure modes with a bill |
| **Hand-wave scaling** | "It scales horizontally" | Statelessness is a property you *design*, not a word you say |
| **Consistency blindness** | "We'll just use eventual consistency" | Eventual is a bound you must state: how stale, for how long, visible to whom |
| **Latency denial** | "The cache makes it fast" | Fast relative to what, at what hit rate, with what miss cost |
| **Single point of failure denial** | "The load balancer is highly available" | Then what balances the load balancer |
| **Premature distribution** | Microservices on day one | You bought operational cost before you had scale |
| **Estimation theatre** | "About a million users" | Show the arithmetic or drop the number |

---

## After the grill

I write `log/chNN.md`:

```markdown
# ch09 · Replication — grill log

Date: 2026-12-15 · Level: normal · Score: 8/12 (R1 3, R2 2, R3 1, R4 2)

## Broke on
Quorum math under a partition — I said R+W>N gives consistency, but could not
explain why a sloppy quorum with hinted handoff can still return stale data.

## Number I forgot
Cross-region RTT — said 20 ms, it is ~100 ms.

## Trade-off I could not defend
Multi-leader vs single-leader for offline edits.

## Next action
Re-read DDIA ch5 §"Problems with Replication Lag"; redo ch09 build task.
```

The log is the actual curriculum. The chapters are just the map.
