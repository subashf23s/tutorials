# Ch 18 · Resilience patterns

> Part 4 · Reliability · ~90 min · Prereq: ch03, ch15

## Why this matters

Distributed systems fail in ways that are worse than "down." A slow dependency, a
retry storm, or a full thread pool produces partial failures that are harder to
diagnose than a clean crash — and often take the whole system down after the original
trigger has recovered.

Resilience is the set of decisions that make failure *bounded* and *recoverable*.

## The model

### Failure domains

| Domain | Example failure | Independence requirement |
|---|---|---|
| Process | Crash, OOM | Multiple instances |
| Node | Kernel panic, disk | Anti-affinity |
| Rack | Switch failure | Spread across racks |
| AZ | Power, network | Multi-AZ |
| Region | Disaster | Multi-region |
| Dependency | Slow/failing service | Timeouts, circuit breakers |

**Correlated failure is the thing that kills you.** Replicas that share a deployment
pipeline, a config service, a DNS record, or a network path fail together.

### Timeouts

Derive from the latency distribution, not from a round number:

```
timeout ≈ p99 × 1.5–2
```

And respect the caller's budget: if the client has 500 ms and you have already spent
200 ms, your downstream timeout is 300 ms, not 2 s. **Deadline propagation** makes
this automatic.

### Retries

```
delay = min(cap, base × 2^attempt) × random(0, 1)   # full jitter
```

Rules:

- Retry only **idempotent** operations (or with an idempotency key).
- Cap total retries with a **retry budget** (e.g. 10% of successful requests).
- Never retry on 4xx (except 429 with `Retry-After`).
- Add jitter, or all clients retry in lockstep.

**Why retries amplify:** if 10% of requests fail and each retries 3 times, you add 30%
load exactly when the system is already struggling. That is a retry storm.

### Circuit breakers

```
closed --(N failures)--> open --(cooldown)--> half-open --(success)--> closed
                                                   |
                                              (failure) --> open
```

Per-dependency, not global. The half-open probe is what allows recovery.

### Bulkheads

Isolate resources per dependency: separate thread pools, connection pools, or even
instances. One slow dependency consumes only its own pool.

**The failure it prevents:** a single slow call type saturates a shared thread pool,
and every endpoint — including health checks — stops responding.

### Graceful degradation

| Level | Behaviour |
|---|---|
| Full | Normal |
| Stale | Serve cached/last-known data |
| Reduced | Disable non-critical features |
| Read-only | Refuse writes, keep reads |
| Error page | Explain, offer retry |

Decide the levels in advance and make them observable.

### Cascading failure

The classic loop:

```
dependency slows → requests queue → threads exhaust → timeouts fire
→ clients retry → more load → dependency slows further → ...
```

Each arrow is a design choice you can break: shorter timeouts, a breaker, a bulkhead,
and a retry budget.

### Metastable failure

A system that stays broken after the trigger is gone, because the recovery path is also
overloaded. Example: a cache flush sends all traffic to the DB; the DB is now saturated,
so the cache can never be repopulated, so the DB stays saturated.

Escape requires a **load-shedding or admission-control** mechanism that reduces load
below the recovery threshold — not just waiting.

### Retry storms and coordinated omission

- **Retry storm**: retries add load at the worst time. Fix with budgets and jitter.
- **Coordinated omission**: a load test that waits for a slow response before sending
  the next request underestimates latency, because real clients would have given up and
  retried. Fix with open-model load testing.

## Numbers to hold

- Retry budget: 10% of successful requests.
- Backoff: base 100–500 ms, cap 10–30 s, full jitter.
- Timeout = p99 × 1.5–2, bounded by the remaining budget.
- Breaker: 5 failures / 10 s → open 30 s → half-open.
- Queue depth > 1–2 s of service time = warning.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Short timeout | Fast failure, more retries | Fewer false failures, slow recovery |
| Retry | Higher success | More load at saturation |
| Degrade | Stay up, wrong answers | Fail cleanly |
| Breaker | Protect system | Fail fast for users |

## Traps

- Retrying non-idempotent writes.
- Infinite retries with no budget.
- Timeouts longer than the caller's.
- Circuit breaker with no recovery probe.
- Caching failure responses.
- Testing resilience only in staging with no load.

## Build

Build a service with a flaky dependency. Add, one at a time: timeouts, jittered retries,
a circuit breaker, and a bulkhead. Measure success rate and p99 after each under a 3×
load spike. Then remove the retry budget and watch the storm.

---

## Grill bank

### Round 1 · Recall

**1. How do you derive a timeout from a latency distribution?**

<details><summary>Answer</summary>

`p99 × 1.5–2`, capped by the caller's remaining budget. Using the average cuts off the
tail; using a huge number turns a slow dependency into a stuck thread. The timeout
should be per-hop and propagated as a deadline so each layer budgets the remainder.
</details>

**2. Why is full jitter necessary in retries?**

<details><summary>Answer</summary>

Without jitter, all clients that failed at the same moment retry at the same moment,
producing a synchronized thundering herd that re-creates the overload. Randomising the
delay spreads retries across the window.
</details>

**3. What is a retry budget and why is it better than a retry count?**

<details><summary>Answer</summary>

A cap on retries as a fraction of successful traffic (e.g. 10%). A retry count per
request allows total retry volume to scale with traffic, which is exactly wrong at
saturation. A budget keeps retry load bounded relative to real demand.
</details>

**4. What is a metastable failure, and how do you escape one?**

<details><summary>Answer</summary>

A state where the system remains broken after the trigger is gone because recovery
itself requires capacity that is unavailable (e.g. cache flush → DB saturated → cache
cannot refill). Escape by reducing load below the recovery threshold: shed traffic,
disable the offending path, or restart into a known state. Waiting does not work.
</details>

**5. What is coordinated omission?**

<details><summary>Answer</summary>

A measurement error in closed-model load tests: the generator waits for a response
before sending the next request, so when the server slows, the generator sends less
load and the measured latency understates what real clients (who time out and retry)
would experience. Open-model testing fixes it.
</details>

### Round 2 · Apply

**6. Walk through how one slow dependency takes down your whole service.**

<details><summary>Answer</summary>

The dependency's latency rises → your requests to it hold threads/connections longer →
the shared pool fills → unrelated endpoints queue behind it → your own p99 rises →
clients time out and retry → load increases → the pool stays full → health checks fail →
the load balancer removes instances → the remaining instances take more load. Each step
is a missing control: timeout, bulkhead, breaker, retry budget, health-check design.
</details>

**7. Design a retry policy for a payment API.**

<details><summary>Answer</summary>

Retry only on network errors/timeouts/5xx, never on 4xx. Require an idempotency key so a
retry cannot double-charge. Backoff with full jitter, 3–5 attempts, cap ~30 s, and a
global retry budget. If the provider returns a definitive decline, do not retry. Log
every attempt with the idempotency key for reconciliation.
</details>

**8. Your circuit breaker opens. What does the user see, and how do you recover?**

<details><summary>Answer</summary>

The user sees a fast, clear error or a degraded response (cached/fallback). Recovery is
automatic: after the cooldown, the breaker goes half-open and lets a probe through; on
success it closes, on failure it reopens with a longer cooldown. Users should be told
what happened and whether to retry.
</details>

**9. How do you set a timeout when you only know the average latency?**

<details><summary>Answer</summary>

You cannot, reliably — measure the distribution. As a stopgap, use a conservative
multiple (e.g. 5–10× average) and instrument the tail immediately, because a
latency distribution with a heavy tail will blow past any average-based guess. The
right answer is to add percentile metrics before choosing the number.
</details>

**10. Retries improve success from 98% to 99.5% but the system falls over at peak. Explain and fix.**

<details><summary>Answer</summary>

The improvement comes from retrying failures, but at peak those failures are caused by
overload, so retries add 30%+ load and push the system further into saturation — success
drops and the failure is self-reinforcing. Fix: retry budget, jitter, circuit breakers,
and load shedding so retries only happen when there is headroom.
</details>

### Round 3 · Break

**11. A dependency is down for 10 minutes. What should your service do at minute 1, 5, and 10?**

<details><summary>Answer</summary>

Minute 1: breaker opens, requests fail fast or serve stale, alerts fire. Minute 5:
degraded mode is visible (feature disabled, banner), load is shed if needed, on-call is
investigating. Minute 10: if it is still down, decide whether to fail the feature
entirely, queue work for later, or escalate. The key is that behaviour is pre-decided,
not improvised.
</details>

**12. Your bulkhead pools are sized equally, but one dependency is 10× slower. What happens?**

<details><summary>Answer</summary>

The slow dependency's pool fills and rejects, which is correct — but if the pool is
sized by request rate rather than concurrency, it may be too small for normal load or
too large to protect. Size each pool by `rate × latency` (Little's Law) for that
dependency, and monitor queue depth per pool.
</details>

**13. After an incident, the system stays at 100% CPU for an hour even though traffic returned to normal. Why?**

<details><summary>Answer</summary>

A metastable state: some recovery process (cache refill, compaction, backlog drain,
retry queue) is consuming the capacity that would be needed to recover. Fix: identify
the feedback loop, shed or pause the recovery work, and restart components into a clean
state. Prevention: admission control and bounded queues so the loop cannot form.
</details>

### Round 4 · Defend

**14. "Why not retry aggressively? Users prefer success."**

<details><summary>Answer</summary>

Because retries are borrowed capacity: they succeed by consuming the headroom that
keeps the system stable. Aggressive retries convert a partial failure into a full
outage, which is worse for every user. A retry budget plus a breaker gives success
where it is cheap and fast failure where it is not.
</details>

**15. "Circuit breakers add complexity — can't we just rely on timeouts?"**

<details><summary>Answer</summary>

Timeouts bound each request but not the aggregate: every request still pays the timeout
and holds a resource. A breaker stops sending requests to a dependency that is known to
be failing, which protects your capacity and gives the dependency room to recover.
Timeouts are per-request; breakers are per-dependency and per-time.
</details>
