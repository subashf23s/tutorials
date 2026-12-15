# Ch 15 · Rate limiting, load shedding, and admission control

> Part 3 · Interfaces · ~90 min · Prereq: ch03, ch04

## Why this matters

Every system has a capacity. The only question is whether you choose what happens when
you exceed it, or let the system choose for you. Left alone, overload produces the
worst outcome: everyone gets a slow error, retries amplify the load, and the system
stays down after the trigger passes.

Rate limiting and load shedding are how you convert "we fell over" into "some requests
were rejected quickly, the rest succeeded."

## The model

### Algorithms

**Fixed window** — counter per window.

```
key = user:window_start
INCR key; EXPIRE key window
allow if count <= limit
```

Cheap, but allows 2× the limit at the boundary (100 at 12:00:59 and 100 at 12:01:00).

**Sliding window log** — store timestamps of requests; count those within the window.
Accurate, but memory grows with request volume.

**Sliding window counter** — weighted blend of the current and previous window.
Approximate, cheap, smooths the boundary.

**Token bucket** — tokens refill at rate `r` up to burst `b`; each request takes one.
Allows bursts up to `b`, sustains `r`. The standard choice.

**Leaky bucket** — queue drains at a fixed rate; smooths output but adds latency.

**GCRA** (generic cell rate algorithm) — a single timestamp per key, mathematically
equivalent to a token bucket, very memory-efficient.

### Distributed rate limiting

The naive version is a per-node counter, which multiplies your limit by the node count.
The shared version uses Redis:

```lua
-- atomic check-and-decrement
local tokens = tonumber(redis.call('GET', key) or burst)
local now = tonumber(ARGV[1])
-- refill based on elapsed time, then decrement if available
```

**The race:** read-modify-write without atomicity over-admits under concurrency. Use a
Lua script or `INCR` with a conditional.

**The approximation:** even atomic, a distributed counter has a window of
inconsistency across nodes. Bound it: "at most limit + N overshoot," where N is the
number of nodes.

**The fallback:** if Redis is unavailable, decide now whether to fail open (allow,
risk overload) or fail closed (reject, guarantee safety). For abuse prevention, fail
closed per-key; for availability protection, fail open with a local fallback limiter.

### What to limit on

| Dimension | Use |
|---|---|
| IP | Anonymous abuse, but shared NAT breaks it |
| User / API key | Fairness, billing |
| Tenant | Noisy neighbour isolation |
| Endpoint | Protect expensive operations |
| Cost-weighted units | A search costs 10, a read costs 1 |

Cost-weighted limiting is the senior move: it reflects actual resource consumption
rather than request count.

### Fairness

- **Per-tenant quotas** with a global cap.
- **Weighted fair queueing** — each tenant gets a share proportional to weight.
- **The noisy neighbour problem:** one tenant at 60% of traffic starves the rest unless
  you isolate. Fix with per-tenant pools or cells.

### Load shedding and admission control

- **Admission control** at the edge: reject before doing work.
- **Priority classes**: shed batch/background first, then low-tier users, never
  health checks or payments.
- **Shed early**: a fast `429` is better than a slow timeout.
- **Queue, then shed**: bounded queue with a deadline; if it cannot be served in time,
  reject.

### Circuit breakers and bulkheads

- **Circuit breaker**: closed → open after N failures → half-open probe → closed.
- **Bulkhead**: separate pools per dependency so one slow call cannot starve the rest.
- **Adaptive concurrency**: limit in-flight requests to what the service can actually
  handle (AIMD: increase on success, decrease on latency/errors).

### Hedged requests

Send a duplicate request to a second replica after a delay (e.g. p95); take the first
response. Cuts tail latency dramatically for a small load increase — but only for
idempotent operations, and only when the extra load is affordable.

## Numbers to hold

- Token bucket: burst = `b`, sustained = `r`.
- Redis `INCR` ~100k ops/s per node.
- Sliding log memory = requests per window.
- Shed at 80–90% utilisation; queue depth > 1–2 s of service time is a warning.
- Hedging adds 5–10% load for a large p99 reduction.
- `Retry-After` should reflect actual recovery time, not a constant.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Fixed vs sliding window | Cheap, boundary burst | Accurate, more state |
| Global vs local limit | Fair, coordination cost | Cheap, approximate |
| Shed vs queue | Fast failure, angry users | Smooth, latency explosion |
| Fail open vs closed | Available, overload risk | Safe, outage risk |

## Traps

- Rate limiting *after* the expensive work.
- Per-node limits that multiply by node count.
- No distinction between tenant tiers.
- Circuit breaker with no half-open probe.
- Retries that bypass the limiter.
- Shedding without `Retry-After`.
- Hedging non-idempotent requests.

## Build

Implement token-bucket and sliding-window limiters in Redis with Lua. Load-test at 2×
capacity and compare p99 and error rate with and without admission control. Then break
Redis and verify your fail-open/closed choice behaves as designed.

---

## Grill bank

### Round 1 · Recall

**1. Token bucket vs leaky bucket — what does each shape?**

<details><summary>Answer</summary>

Token bucket allows bursts up to the bucket size while sustaining a refill rate — good
for APIs where occasional bursts are fine. Leaky bucket drains at a fixed rate, so
output is smooth and latency is added when the queue is non-empty — good for protecting
a downstream that cannot handle bursts.
</details>

**2. Why does a fixed window allow 2× the limit?**

<details><summary>Answer</summary>

Because the counter resets at the boundary: a client can send the full limit in the last
instant of window N and the full limit in the first instant of window N+1, producing
2× the limit in a short span across the boundary. Sliding windows or token buckets
avoid it.
</details>

**3. What is the race in a distributed rate limiter, and how do you fix it?**

<details><summary>Answer</summary>

Two nodes read the same counter value, both decide the request is allowed, and both
decrement — over-admitting. Fix with an atomic operation: a Lua script that does
read-refill-check-decrement in one round trip, or `INCR` with a conditional. Even then,
a small overshoot across nodes is unavoidable; bound it.
</details>

**4. Circuit breaker states and transitions?**

<details><summary>Answer</summary>

Closed (normal, count failures) → Open (reject immediately for a cooldown) → Half-open
(allow a probe; success closes, failure reopens). The half-open state is what makes
recovery possible; without it, the breaker either never closes or flaps.
</details>

**5. What is a bulkhead and what failure does it prevent?**

<details><summary>Answer</summary>

Isolating resources per dependency (separate thread pools, connection pools, or
instances) so that one slow dependency exhausts only its own pool. Without it, a single
slow call consumes all threads and takes down unrelated endpoints.
</details>

### Round 2 · Apply

**6. Implement a distributed token bucket for 10k rps across 20 nodes. Where is the race, and how do you bound the error?**

<details><summary>Answer</summary>

Keep the bucket in Redis: `{tokens, last_refill}` per key, refilled by elapsed time, in a
Lua script for atomicity. The race is concurrent read-modify-write; Lua eliminates it
within a shard. Error bound: with 20 nodes and no local caching, the limit is exact per
key; if you use local buckets with periodic sync, the overshoot is up to `20 × sync_interval
× rate`.
</details>

**7. Design fair rate limiting for a multi-tenant API where one tenant is 60% of traffic.**

<details><summary>Answer</summary>

Two levels: a global limiter (protect the system) and per-tenant quotas (fairness). Give
each tenant a reserved share plus a burst allowance; use weighted fair queueing so a
tenant cannot consume another's share. Isolate the largest tenants into their own cell
or pool. The global cap protects the system; the per-tenant cap protects each other.
</details>

**8. Your service is at 95% CPU. What do you shed first?**

<details><summary>Answer</summary>

Background and batch work, then low-priority/analytics traffic, then free-tier users —
never health checks, auth, or revenue-critical paths. Shed at the edge (admission
control) so the work is not done at all, and return `503` with `Retry-After`. The
decision order must be pre-agreed, not invented during the incident.
</details>

**9. Circuit breaker vs load shedder — what does each protect?**

<details><summary>Answer</summary>

The circuit breaker protects *you* from a failing *dependency*: it stops sending
requests that will fail. The load shedder protects the *system* from too much *inbound*
work: it rejects requests early. One is about outbound failure, the other about inbound
overload; a mature system has both.
</details>

**10. When do hedged requests make things worse?**

<details><summary>Answer</summary>

When the system is already saturated (the duplicate adds load and makes the tail worse),
when the operation is not idempotent (double side effects), or when the extra 5–10% load
crosses a capacity threshold. Hedge only when there is spare capacity and the operation
is safe to repeat.
</details>

### Round 3 · Break

**11. The rate limiter's Redis dies. What happens?**

<details><summary>Answer</summary>

Depends on the chosen policy. Fail closed: all limited requests are rejected — a
self-inflicted outage, but the backend is safe. Fail open: the backend takes full load
and may fall over — an outage with a worse blast radius. The right answer is a hybrid:
fail open with a conservative local limiter per node, alert loudly, and restore Redis.
</details>

**12. A client ignores 429 and retries immediately in a loop. What do you do?**

<details><summary>Answer</summary>

Escalate: increase the penalty (exponential backoff per key), temporarily block the key,
and if it persists, block at the edge (WAF/IP). Also check whether the client is
retrying because your `Retry-After` is wrong or your timeout contract is unclear — a
well-behaved client should not loop, so a loop is a signal about your API too.
</details>

**13. You add a global rate limit. Latency doubles. Why?**

<details><summary>Answer</summary>

The global limit adds a synchronous round trip to Redis on every request. At high QPS,
that is a network hop plus contention on a hot key. Fixes: local token buckets with
periodic global sync (approximate but fast), sharding the limiter key, or enforcing the
global limit only on a sample of requests.
</details>

### Round 4 · Defend

**14. "Why not just add more capacity instead of shedding?"**

<details><summary>Answer</summary>

Because capacity is not elastic on the timescale of a spike, and the downstream
(database, third-party API) may not scale at all. Shedding is how you protect the
parts you cannot scale. Adding capacity is the right long-term answer; shedding is the
control that keeps you alive until it arrives.
</details>

**15. "Rate limiting by IP is standard — why complicate it with cost-weighted units?"**

<details><summary>Answer</summary>

Because requests are not equal: one search may cost 100× a read. Counting requests lets
a cheap endpoint be abused for free and a heavy endpoint exhaust capacity at a low
request count. Cost-weighted limits align the limit with the resource you are actually
protecting, and they make billing and abuse detection consistent.
</details>
