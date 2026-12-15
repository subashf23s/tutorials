# Ch 03 · SLOs, latency, and error budgets

> Part 0 · Method · ~90 min · Prereq: ch02

## Why this matters

"It should be fast and reliable" is not a requirement; it is a wish. The engineering
version is a number with a consequence attached: an SLO that, when missed, changes
what you ship. Without that, reliability work has no priority and no stopping rule.

This chapter gives you the vocabulary to argue about reliability without hand-waving
— and the arithmetic that shows why "five nines" is usually a lie.

## The model

### SLI, SLO, SLA

| Term | Definition | Example |
|---|---|---|
| **SLI** | A measurement | fraction of requests with status < 500 and latency < 200 ms |
| **SLO** | A target for an SLI | 99.9% over 30 days |
| **SLA** | A contract with a penalty | 99.9% or service credits |

The SLI is what you measure; the SLO is what you aim for; the SLA is what you owe.
Confusing them is the most common reliability mistake: teams quote the SLA as the
target and then have no margin.

### Availability composition

**Serial** (a depends on b depends on c):

```
A_total = A₁ × A₂ × … × Aₙ
```

Ten services at 99.9% in series = 99.0% — you lost an order of magnitude by
composing.

**Redundant** (two independent replicas):

```
A_total = 1 − (1 − A₁)(1 − A₂)
```

Two 99.9% replicas = 99.9999%.

**The catch:** redundancy only helps if failures are *independent*. A shared
database, a shared DNS, or a shared config service collapses the math back to the
weaker serial case. This is why "we have three replicas" is not an availability
answer until you name what they do *not* share.

### Latency is a distribution

- **Average** is useless: it hides the users who leave.
- **p50** is the typical experience.
- **p99** is what your slowest 1% see — and with fan-out, it is what *most* users
  see at least once.

**Tail amplification:** if a request fans out to N services, each with an
independent 1% chance of being slow, the probability that at least one is slow is
`1 − 0.99^N`. At N=100, that is 63%. This is why a p99 of 1% per dependency is not
acceptable for a fan-out of 100.

### Throughput vs latency: the utilisation curve

Service time is roughly constant until the system approaches saturation, then
queueing delay explodes:

| Utilisation | Queueing delay (relative to service time) |
|---|---|
| 50% | ~1× |
| 70% | ~2× |
| 80% | ~4× |
| 90% | ~9× |
| 95% | ~19× |

This is why "we have 20% headroom" is a reliability requirement, not waste. It is
also why a system that is "fine at 60% CPU" falls over at 85%.

### Little's Law

```
L = λ × W
```

- L = requests in flight
- λ = arrival rate (rps)
- W = time in system (s)

1,000 rps at 100 ms → 100 in flight. This sizes thread pools, connection pools, and
instance counts. It also explains retry storms: retries increase λ exactly when W is
already inflated, so L grows quadratically.

### Error budgets

If your SLO is 99.9% over 30 days, you have `0.001 × 30 × 24 × 60 = 43.2 minutes` of
allowed downtime. That is the **error budget**.

- Burn it slowly → ship features.
- Burn it fast → freeze releases and fix reliability.
- Burn it all → the SLO was wrong, or the system is.

**Burn-rate alerting:** alert when you are consuming budget faster than sustainable.
A 14.4× burn rate over 1 hour consumes 2% of a 30-day budget — a good fast-burn
alert. A 6× rate over 6 hours is a good slow-burn alert.

### Durability ≠ availability

- **Availability**: can I reach it now?
- **Durability**: once written, will it still be there?

S3's "11 nines" is durability. It says nothing about whether S3 answers your request
this second. A system can be 99.999999999% durable and 99.9% available.

## Numbers to hold

| Nines | Per year | Per month | Per day |
|---|---|---|---|
| 99% | 3.65 d | 7.2 h | 14.4 min |
| 99.9% | 8.77 h | 43.8 min | 1.44 min |
| 99.99% | 52.6 min | 4.38 min | 8.6 s |
| 99.999% | 5.26 min | 26 s | 0.86 s |

- p99 tail amplification: `1 − 0.99^N`.
- Utilisation 80% → ~4× delay; 90% → ~9×.
- 30-day error budget at 99.9% = 43.2 min.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Availability vs consistency | Stay available, serve stale | Refuse writes, stay correct |
| Latency vs cost | More replicas, closer PoPs | Fewer replicas, higher latency |
| Reliability vs velocity | Freeze on budget burn | Ship and accept risk |
| Tail latency vs simplicity | Hedged requests (+5–10% load) | Single request, accept p99 |

## Traps

- **Quoting the SLA as the SLO.** You then have zero margin and no policy.
- **Averaging latency.** It hides the tail that loses users.
- **Claiming 99.99% while depending on a 99.9% service in series.**
- **Alerting on causes** (CPU high) instead of symptoms (users failing).
- **Treating the error budget as advisory.** If nothing changes when it is spent,
  it is decoration.
- **Forgetting shared dependencies** when doing redundancy math.

## Build

Write an SLO document for a service you actually use. Two or three SLIs, targets,
measurement windows, the error budget policy (what freezes when it burns), and the
alert thresholds with burn rates. Then compute: what is the maximum availability of
your service if it depends on three 99.95% services in series?

---

## Grill bank

### Round 1 · Recall

**1. SLI vs SLO vs SLA — one line each.**

<details><summary>Answer</summary>

SLI = a measurement (e.g. fraction of requests under 200 ms). SLO = a target for that
measurement (99.9% over 30 days). SLA = a contract with a consequence (credits) if
the SLO is missed. The SLO should be stricter than the SLA, or you have no margin.
</details>

**2. Two 99.9% services in series. What is the combined availability?**

<details><summary>Answer</summary>

0.999 × 0.999 = 0.998001, i.e. 99.8%. You lose ~0.1 percentage point per serial
dependency. Ten in series gives 99.0% — a full order of magnitude worse than each
component.
</details>

**3. Two independent 99.9% replicas. Combined availability?**

<details><summary>Answer</summary>

1 − (1 − 0.999)² = 1 − 0.000001 = 99.9999%. But only if failures are independent.
Shared dependencies (one database, one DNS) make them correlated, and the formula
collapses to the shared component's availability.
</details>

**4. What is an error budget, numerically, for 99.9% over 30 days?**

<details><summary>Answer</summary>

0.1% of 30 days = 0.001 × 43,200 minutes = 43.2 minutes of allowed unavailability per
30-day window. The budget is a *policy tool*: spend it on releases, freeze when it is
exhausted.
</details>

**5. What does a 14.4× burn rate over one hour mean?**

<details><summary>Answer</summary>

You are consuming error budget 14.4 times faster than the sustainable rate. Over one
hour that consumes 2% of a 30-day budget. It is the standard fast-burn alert
threshold: high enough to avoid noise, low enough to catch a real outage early.
</details>

### Round 2 · Apply

**6. A request fans out to 50 shards, each with p99 = 10 ms and independent 1% slow probability. What do 1% of users see?**

<details><summary>Answer</summary>

The probability that at least one shard is slow is 1 − 0.99^50 ≈ 39.5%. So roughly
40% of requests hit at least one slow shard. The user-visible p99 is therefore much
worse than 10 ms — it is the p99 of the *maximum* across 50 shards, which sits in the
tens to hundreds of ms. This is why fan-out designs need per-shard hedges or
partial results.
</details>

**7. Your SLO is 99.95% and you depend on a 99.9% database. Reconcile.**

<details><summary>Answer</summary>

You cannot, in series — 99.9% is your ceiling. Options: (a) lower the SLO to 99.8%
and be honest; (b) reduce dependence — cache reads so the database is not on every
request path, and degrade to stale reads when it is down; (c) add a second
independent data path (read replica in another AZ with its own failure domain).
The real answer is (b) plus (c): change the dependency graph, not the number.
</details>

**8. At 5,000 rps and 80 ms average latency, how many concurrent requests, and what capacity target?**

<details><summary>Answer</summary>

L = 5,000 × 0.08 = 400 in flight. At a 70% utilisation target you need capacity for
~570 concurrent. If your p99 is 300 ms, size for the tail: 5,000 × 0.3 = 1,500 in
flight at peak tail, which is the number that actually breaks pools.
</details>

**9. The product manager wants 100 ms p99 on a cross-region call. What do you say?**

<details><summary>Answer</summary>

A single cross-region round trip is ~100 ms, so a 100 ms p99 budget allows exactly
one network hop and no compute. Either move the data/compute to the user's region
(read-local replica, edge cache), or relax the budget to ~250 ms. There is no
engineering that makes light cross a continent in 100 ms.
</details>

**10. Your service is at 60% CPU and p99 is fine. At 85% CPU, p99 triples. Why?**

<details><summary>Answer</summary>

Queueing. Service time is roughly constant, but wait time grows non-linearly with
utilisation. At 85% utilisation the queueing delay is roughly 5–6× the service time,
so a 20 ms service becomes >100 ms of waiting. CPU is a proxy; the real variable is
queue depth relative to service rate.
</details>

### Round 3 · Break

**11. You burn 40% of a 30-day budget in one day. What happens next, and who decides?**

<details><summary>Answer</summary>

The error budget policy fires: releases freeze (except reliability fixes), the team
does a focused investigation, and the SLO owner — usually the service owner with
engineering management — decides whether to roll back, patch, or formally renegotiate
the SLO. The point is that the decision is pre-agreed, not argued during the
incident.
</details>

**12. A dependency's p99 degrades from 50 ms to 500 ms but its average is unchanged. Your dashboard shows green. What is wrong?**

<details><summary>Answer</summary>

The dashboard is alerting on averages. The tail moved 10× while the mean held, which
means a subset of requests — and with fan-out, a large fraction of users — are
suffering. Fix: alert on p99/p999 of the user-facing SLI, and on the dependency's
tail, not its mean.
</details>

**13. Your redundancy math says 99.9999%, but you had a 20-minute outage last month. What did the math miss?**

<details><summary>Answer</summary>

Correlated failure. The replicas shared something — a deployment pipeline, a config
service, a DNS record, a network path, or a bad release. Redundancy only buys
availability across *independent* failure domains. The audit question is: what do
all my replicas have in common, and can I lose it?
</details>

### Round 4 · Defend

**14. "Why not aim for 100% availability?"**

<details><summary>Answer</summary>

Because the last nines cost more than they are worth and force you to stop changing
the system. 100% means no deploys, no experiments, no recovery from a bad state —
you would be trading all product velocity for a number no user can perceive. The
right target is the cheapest one that keeps users from noticing, and that is an
empirical question.
</details>

**15. "Our SLA is 99.9%, so our SLO should be 99.9%."**

<details><summary>Answer</summary>

No — the SLO must be stricter than the SLA, or you have no margin and you are
breaching your contract the moment you hit your internal target. Typical practice:
SLO 99.95%, SLA 99.9%. The gap is the buffer that absorbs measurement error and
short incidents before they become contractual.
</details>
