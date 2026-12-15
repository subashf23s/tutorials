# Ch 28 · Case study: rate limiter as a service

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch15

## The prompt

"Design a rate-limiting service used by all internal teams. It must support per-key
limits, global limits, and quotas for billing."

## Requirements

- 1M distinct keys, 100k checks/s.
- Limits configurable per key, per endpoint, per tenant.
- Enforcement must not add more than ~2 ms p99.
- Must degrade predictably if its own store fails.

## The design

### 1. Shape

Two modes:

- **Embedded library** — the limiter runs in the caller's process with a local token
  bucket, synced periodically. Fast, approximate.
- **Sidecar/service** — a network call to a limiter service. Exact-ish, adds latency.

The right answer for 100k/s: **local token buckets + a shared store for the global
budget**, with a sync interval. You cannot do a Redis round trip per check at 100k/s
without a large cluster.

### 2. Algorithm

Token bucket per `(key, limit_id)`:

```
tokens = min(burst, tokens + elapsed × rate)
allow if tokens >= 1; tokens -= 1
```

Lua in Redis for the shared version; atomic and one round trip.

### 3. Hierarchy

```
global (protect infrastructure)
  └ tenant quota (fairness, billing)
      └ user/key limit (abuse)
          └ endpoint cost-weighted limit (protection)
```

Each level is a separate bucket. A request must pass all applicable levels.

### 4. Distribution

- Config pushed to every node (small, versioned, cached).
- Shared counters in Redis sharded by key.
- For the global limit, accept a small overshoot: `nodes × sync_interval × rate`.

### 5. Failure policy

| Failure | Policy |
|---|---|
| Redis unavailable | Fail open with local buckets + alert |
| Config service down | Use last known config |
| Limiter latency high | Bypass with local limiter |

Fail closed is correct only for abuse prevention, not for availability protection.

### 6. Billing quotas

Quotas are a *billing* concern: track usage per tenant over a month, with an async
aggregator, not the hot-path limiter. Enforce hard caps at the edge; reconcile the bill
from the event log.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Local vs central | Local buckets + shared sync | Latency and throughput |
| Algorithm | Token bucket | Bursts plus sustained rate |
| Failure mode | Fail open + local limiter | Availability over perfect limiting |
| Quota accounting | Async, event-based | Accuracy without hot-path cost |

## Failure modes

- **Redis hotspot**: one key (a big tenant) saturates a shard → shard the key or use local
  buckets for hot tenants.
- **Clock skew** between nodes → drift in token refill; use monotonic clocks.
- **Config push lag** → new limits apply inconsistently for seconds.
- **Fail-open storm**: Redis down, everything allowed, backend overloaded — the local
  limiter must have a conservative default.

## Grill

**1. Implement a distributed token bucket for 10k rps across 20 nodes. Where is the race?**
<details><summary>Answer</summary>
Concurrent read-refill-decrement on the same key. Fix with a Lua script (atomic in Redis) or
per-node local buckets with a shared budget synced periodically. The latter trades exactness
for latency.
</details>

**2. What happens when the limiter's Redis dies?**
<details><summary>Answer</summary>
Fail open with a conservative local limiter per node, alert loudly, and restore Redis. Fail
closed would turn a limiter outage into a product outage; fail open without a local limiter
turns it into a backend overload.
</details>

**3. How do you enforce a global limit without a global lock?**
<details><summary>Answer</summary>
Approximate it: each node gets `global_limit / N` as a local budget, synced periodically, or
use a shared counter with a small overshoot tolerance. Perfect global limiting requires
coordination that costs more latency than the limit is worth.
</details>

**4. One tenant is 60% of traffic. How do you stop them starving everyone?**
<details><summary>Answer</summary>
Per-tenant quotas plus weighted fair queueing, and isolate the largest tenants into their own
cell or pool. The global limit protects infrastructure; the per-tenant limit protects each
other.
</details>

**5. How do you bill accurately for quota?**
<details><summary>Answer</summary>
Emit a usage event per allowed request (or per batch) to a stream, aggregate per tenant per
period, and reconcile against the limiter's counters. The hot path counts approximately; the
bill is computed from durable events.
</details>

**6. A client ignores 429 and hammers you. What now?**
<details><summary>Answer</summary>
Escalate the penalty (exponential backoff per key), then block the key at the edge, then the
IP. Also check your `Retry-After` and timeout contract — a well-behaved client should not loop.
</details>

**7. The limiter adds 2 ms p99 to every request. Is that acceptable?**
<details><summary>Answer</summary>
Against a 100 ms budget, 2 ms is 2% — acceptable if it prevents far worse. But at 100k/s, the
cluster cost is significant; local buckets with periodic sync cut it to microseconds. Measure
the trade, do not assume.
</details>

**8. How do you test a rate limiter?**
<details><summary>Answer</summary>
Deterministic unit tests on the algorithm (boundary, refill, burst), a clock-injected test for
time, and load tests at 2× capacity measuring overshoot and p99. Plus chaos: kill Redis and
verify the fail-open/closed behaviour.
</details>

**9. "Why not let each service implement its own limiter?"**
<details><summary>Answer</summary>
Because you get N inconsistent implementations, N failure policies, and no global view of who
is consuming capacity. A shared service gives consistent semantics and central config; the
cost is a dependency and a latency budget.
</details>
