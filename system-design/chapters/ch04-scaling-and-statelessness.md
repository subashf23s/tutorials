# Ch 04 · Scaling and the stateless tier

> Part 1 · Foundations · ~90 min · Prereq: ch02

## Why this matters

"We'll scale horizontally" is the most common sentence in system design and the least
often true. Horizontal scaling is not a property you announce; it is a set of
properties you *design* by removing every place a request touches local state. This
chapter is the checklist.

## The model

### Vertical vs horizontal

| | Vertical (bigger box) | Horizontal (more boxes) |
|---|---|---|
| Cost curve | Super-linear at the top | Linear, but with coordination overhead |
| Blast radius | One big failure | Many small failures, more moving parts |
| Ceiling | Hardware limit | Effectively none, if stateless |
| Operational cost | Low | High (deploy, discover, balance) |

**Default to vertical until it hurts.** A 64-core box is cheaper than a distributed
system's on-call burden. The signal to go horizontal is not "we're big" but "we need
redundancy" or "we've hit the hardware ceiling."

### What statelessness actually requires

A tier is horizontally scalable when any instance can serve any request. That means
every piece of state must be externalised:

| State | Where it hides | Fix |
|---|---|---|
| Session | In-memory dict, sticky sessions | Signed cookie or shared session store |
| Uploads | Local disk | Object storage with pre-signed URLs |
| Cache | Per-process LRU | Shared cache, or accept per-node staleness |
| Rate limit counters | Per-process | Shared store or partitioned local budgets |
| Idempotency keys | Per-process | Shared store |
| Scheduled jobs | Each node runs the cron | Leader election or a job queue |
| WebSocket connections | Node-local registry | Shared registry + message bus |
| Sequence numbers | Local counter | Coordination service or Snowflake IDs |

### Load balancing

**L4** balances TCP/UDP flows: fast, protocol-agnostic, cannot see URLs or headers.
**L7** terminates HTTP: can route by path, header, cookie, or method; costs more per
request.

Algorithms:

- **Round robin** — fine when requests are uniform.
- **Least connections** — better with variable request cost.
- **Power of two choices (P2C)** — pick two at random, send to the less loaded. Near-
  optimal with O(1) state; the default choice for large fleets.
- **Consistent hashing** — for cache affinity; minimises key movement on scale events.
- **Latency-aware / EWMA** — adapts to slow nodes; complex, can oscillate.

### Health checks

- **Liveness**: is the process alive? Failing it → restart.
- **Readiness**: can it serve traffic *now*? Failing it → remove from the pool.

The classic outage: a health check that returns 200 while the app cannot reach its
database. The load balancer keeps sending traffic and every request fails. Health
checks must exercise the critical dependency, and must fail *fast* but not *flap*
(3 failures over 15–30 s).

### DNS and the edge

DNS is an excellent first hop and a terrible load balancer: TTLs are cached by
resolvers you do not control, so failover takes minutes. Use DNS for geo-routing and
coarse failover; use anycast and a real LB for per-request balancing.

**Anycast**: the same IP announced from many PoPs; BGP routes each user to the
nearest. Fast, but it hides failures until the route changes — and route changes are
slow and sometimes global.

### Autoscaling

Signals, in order of usefulness: queue depth / consumer lag, concurrency (in-flight
requests), custom business metrics, then CPU/memory. CPU is a lagging proxy and is
useless when the bottleneck is the database.

Always set: a minimum (warm capacity), a maximum (cost guard), a cooldown (avoid
thrash), and a scale-in policy that drains connections before termination.

## Numbers to hold

- L4: ~1–10M pps; L7: ~10–100k rps per node.
- Health check: 5–10 s interval, 3 failures to evict, 2 successes to restore.
- DNS TTL: 30–300 s (lower = faster failover, more query load).
- Autoscale warm-up: JVM 30–60 s, container 5–15 s, ML model load minutes.
- Connection reuse saves 1 RTT + TLS handshake per request.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| L4 vs L7 | L4 for raw throughput, gRPC, non-HTTP | L7 for routing, auth, observability |
| Sticky sessions | Cheap, no session store | Breaks on scale-in and node loss |
| Central LB vs client-side | Simple clients, one control point | No SPOF, but logic in every client |
| Aggressive health checks | Fast failover | Flapping and mass eviction |

## Traps

- Adding instances without removing state — you now have N inconsistent copies.
- The load balancer as the new single point of failure.
- Health checks that pass while the app is broken.
- Autoscaling on CPU when the database is the bottleneck.
- Forgetting that scale-in kills in-flight requests unless you drain.
- Assuming DNS failover is fast. It is not.

## Build

Take a small stateful app (Flask/Express with in-memory sessions and local file
uploads). Make it stateless: externalise sessions, uploads, and any counters.
Run two instances behind a local load balancer, kill one mid-request, and prove the
user does not notice.

---

## Grill bank

### Round 1 · Recall

**1. List four kinds of state that hide in an "stateless" service.**

<details><summary>Answer</summary>

Sessions, local file uploads, per-process caches/counters, and scheduled jobs (every
node running the cron). Add: WebSocket connection registries, idempotency key stores,
and locally generated sequence numbers. Any of these makes the tier stateful in
practice.
</details>

**2. L4 vs L7 — what can each see, and what does that cost?**

<details><summary>Answer</summary>

L4 sees IP/port and balances TCP flows: very fast, protocol-agnostic, but cannot
route by URL or header. L7 terminates and parses HTTP: can route by path/header/
cookie and emit per-route metrics, but costs more CPU per request and must handle
protocol details.
</details>

**3. What is power-of-two-choices and why is it the default at scale?**

<details><summary>Answer</summary>

Pick two backends at random, send the request to the one with fewer in-flight
requests. It gets most of the benefit of a global least-connections algorithm with
O(1) state and no coordination, and it avoids the herd behaviour of pure random or
pure round robin under heterogeneous load.
</details>

**4. Liveness vs readiness — what breaks if you confuse them?**

<details><summary>Answer</summary>

Liveness failure restarts the process; readiness failure removes it from the pool.
If a slow dependency fails readiness, all instances get removed and you have an
outage. If a dead process passes liveness, it never restarts. Confusing them produces
either restart loops or a black hole.
</details>

**5. Why is DNS a poor load balancer?**

<details><summary>Answer</summary>

Because resolvers and clients cache records for the TTL, and you do not control them.
Failover can take minutes and is not graceful — clients keep hitting a dead IP until
their cache expires. DNS is good for coarse geo-routing and last-resort failover, not
per-request balancing.
</details>

### Round 2 · Apply

**6. You have 20 app servers behind one LB. Where is the SPOF now?**

<details><summary>Answer</summary>

The LB itself, plus its configuration source and its DNS record. Mitigations: an
active-passive pair with a floating VIP, anycast across PoPs, or client-side load
balancing with service discovery. Also the shared dependencies behind the app tier —
database, cache, config service — are still SPOFs regardless of how many app servers
you add.
</details>

**7. Autoscaling added 10 instances and p99 got worse. Explain.**

<details><summary>Answer</summary>

Likely causes: the new instances are cold (JIT warm-up, empty caches) so they are
slow; the bottleneck is downstream (database connections, a shared lock) so more
instances just add contention; or the health check let them in before they were
ready. Adding capacity to a saturated downstream makes queueing worse, not better.
</details>

**8. Design the health check for a service whose critical dependency is Postgres.**

<details><summary>Answer</summary>

Two endpoints: `/live` returns 200 if the process is running (no dependency checks).
`/ready` does a cheap `SELECT 1` with a 100 ms timeout, and returns 503 on failure.
The LB uses `/ready`; the orchestrator uses `/live`. Add hysteresis: 3 failures to
evict, 2 successes to restore, so a single blip does not remove the fleet.
</details>

**9. Your service holds WebSocket connections. How do you scale it?**

<details><summary>Answer</summary>

Separate the connection tier from the logic tier. Each gateway holds connections and
registers `user → gateway` in a shared store (Redis) with a TTL heartbeat. Messages
are published to a bus; the gateway holding the connection delivers. Scale-out adds
gateways; scale-in must drain (stop accepting, notify clients to reconnect, then
close). The registry is the state that must be externalised.
</details>

**10. A single node handles 5k rps at 40% CPU. You need 20k rps. What do you check before adding three nodes?**

<details><summary>Answer</summary>

Whether the bottleneck is the node or something shared: database connections, cache
throughput, a shared lock, egress bandwidth. If the node is genuinely the limit, three
more gives 20k with headroom. If the database saturates at 8k, adding nodes moves the
failure earlier and makes it harder to diagnose.
</details>

### Round 3 · Break

**11. During a deploy, 30% of instances fail their readiness check simultaneously. What happens, and what do you do?**

<details><summary>Answer</summary>

The LB removes them, so 70% of capacity absorbs 100% of traffic — utilisation jumps
and latency rises, which can push more instances over their own thresholds and
cascade. Mitigations: a circuit breaker on eviction (stop evicting if more than X%
are unhealthy), a minimum healthy floor, and a readiness check that distinguishes
"dependency down" from "this instance is bad."
</details>

**12. Your load balancer's control plane (config distribution) goes down. Data plane still runs. What breaks?**

<details><summary>Answer</summary>

Existing routes keep working; new deployments, config changes, and autoscaling
registrations fail. The system is frozen, not down — which is the correct design:
separate the data plane from the control plane so control-plane outages do not take
traffic. The failure to watch is a config change that never propagates while
instances churn.
</details>

**13. You scale from 10 to 100 instances and the database falls over. What did you get wrong?**

<details><summary>Answer</summary>

You scaled the wrong tier. Each instance holds a connection pool and issues queries;
100 instances × 20 connections = 2,000 connections and 10× the query load. The fix is
a pooler (PgBouncer), read replicas, caching, or batching — not more app servers. The
lesson: scale the bottleneck, and know which one it is before you turn the dial.
</details>

### Round 4 · Defend

**14. "Why not run everything in Kubernetes with an HPA on CPU?"**

<details><summary>Answer</summary>

Because CPU is a lagging proxy that is wrong whenever the bottleneck is downstream or
the workload is I/O-bound. HPA on CPU reacts after latency has already degraded, and
it cannot help when the database is the limit. I would autoscale on concurrency or
queue depth, keep a warm minimum, and cap the maximum so a traffic spike does not
become a database outage.
</details>

**15. "Sticky sessions are simpler — why not just use them?"**

<details><summary>Answer</summary>

Because they convert a stateless tier into a stateful one: you cannot scale in without
killing sessions, a node loss logs users out, and load becomes uneven as sessions
accumulate. The simplicity is borrowed against future operational cost. A signed
cookie or a shared session store is a small amount of work now for a property you
will need the first time you deploy.
</details>
