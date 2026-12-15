# Ch 06 · Caching

> Part 1 · Foundations · ~90 min · Prereq: ch04, ch05

## Why this matters

Caching is the highest-leverage performance tool and the most common source of
"works in staging, wrong in production" bugs. The leverage comes from the 100× gap
between memory and disk; the bugs come from the fact that a cache is a *second copy
of the truth*, and copies drift.

The skill is not "add Redis." It is knowing which layer, which pattern, and exactly
how stale the data can be before it is a correctness bug.

## The model

### The layers

| Layer | Latency | Scope | Consistency |
|---|---|---|---|
| CPU cache | ~1 ns | Process | Hardware |
| In-process (LRU) | ~100 ns | One instance | Per-node, diverges |
| Distributed (Redis) | ~0.5–1 ms | Whole fleet | Shared, still stale |
| CDN / edge | ~10–50 ms | Global | TTL-bound |
| DB buffer pool | ~100 µs | One DB node | Transparent |
| Browser | 0 ms | One user | HTTP semantics |

Each layer trades freshness for speed and scope. The design question is: *how stale
can this particular read be?*

### Patterns

**Cache-aside (lazy)** — read cache; on miss, read DB, write cache.

```
read:  cache hit? → return : (db read → cache set → return)
write: db write → cache delete
```
Simple, resilient to cache failure, but the miss path is slow and there is a
double-write race.

**Read-through** — the cache library loads from the DB on miss. Same semantics,
less application code, more coupling to the cache client.

**Write-through** — write DB and cache together, synchronously. Consistent-ish,
slower writes, and a partial failure can desynchronise them.

**Write-behind (write-back)** — write cache, flush to DB asynchronously. Fast writes,
**data loss on cache failure**, and ordering complexity.

**Refresh-ahead** — refresh hot entries before expiry. Smooths the miss spike, wastes
work on entries that go cold.

### Eviction

- **LRU** — good for recency-skewed access; terrible for a periodic full scan, which
  evicts everything useful.
- **LFU** — good for stable popularity; slow to adapt to change.
- **W-TinyLFU** — frequency sketch + window; the modern default (Caffeine, Redis
  `allkeys-lfu` approximates it).
- **TTL** — not eviction but expiry; the bluntest and most reliable freshness control.

### Invalidation strategies

| Strategy | Freshness | Complexity |
|---|---|---|
| TTL only | bounded by TTL | trivial |
| Explicit delete on write | near-real-time | race-prone |
| Versioned keys (`v2:user:1`) | instant, no deletes | key churn, memory |
| Write-through | strong | slower writes |
| Event-driven purge | precise | needs a reliable bus |

**The double-write race:** two writers update the DB and delete the cache; a reader
repopulates between them and caches stale data. Mitigations: delete-after-write with
a short delay, versioned keys, or a single-writer discipline per key.

### The three cache failure modes

1. **Stampede (thundering herd)** — a hot key expires and 10k requests hit the DB at
   once. Fix: single-flight/request coalescing, or probabilistic early expiry.
2. **Penetration** — requests for keys that do not exist bypass the cache every time.
   Fix: negative caching, or a Bloom filter in front.
3. **Avalanche** — many keys expire simultaneously (e.g. same TTL after a deploy).
   Fix: jittered TTLs, warm-up, or a two-tier cache.

### Hot keys

One key can exceed a single node's capacity. Fixes: replicate the hot key to several
nodes with a random suffix, or cache it in-process on every app node (accepting
per-node staleness), or split the value.

### Redis specifics

- Single-threaded per shard: one slow command blocks everything. Avoid `KEYS`,
  large `SMEMBERS`, and big Lua scripts.
- Persistence: RDB snapshots (minutes of loss), AOF `everysec` (~1 s of loss),
  `appendfsync always` (durable, slow). A cache usually wants neither.
- `maxmemory` + eviction policy: know what happens when full — `noeviction` returns
  errors, `allkeys-lru` silently evicts.
- Cluster mode: 16,384 hash slots; multi-key operations need hash tags.

### CDN

- PoPs cache near users; anycast routes them there.
- TTL vs purge: TTL is simple and eventually correct; purge is fast but racy.
- Cache key: URL + selected headers (`Vary`). Getting this wrong serves one user's
  data to another — a security bug.
- Signed URLs for private content; origin shield to reduce origin load;
  `stale-while-revalidate` to hide origin latency.

## Numbers to hold

- Redis ~100k–1M ops/s per node, sub-ms latency.
- Memory cost ~$5–20/GB/month managed.
- CDN hit ratio: 90–99% static, 60–80% API.
- Cache-aside miss = one DB round trip (~1–10 ms) + recompute.
- Typical TTL: 1 min–24 h depending on tolerance.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Cache-aside vs write-through | Simple, resilient, stale window | Consistent, slower writes, coupled |
| Local vs distributed cache | Nanoseconds, per-node staleness | Network hop, shared view |
| TTL vs event purge | Simple, bounded staleness | Precise, fragile |
| Cache everything vs hot set | High hit rate, memory cost | Lower cost, more misses |

## Traps

- Caching before measuring.
- No TTL → unbounded staleness and memory.
- Stampede on cold start or mass expiry.
- Caching per-user data under a shared key (data leak).
- Assuming Redis is durable.
- Forgetting to invalidate on schema change.
- `KEYS *` in production.

## Build

Add a two-layer cache (in-process + Redis) to a read-heavy endpoint. Measure hit rate
per layer. Then simulate a mass expiry (flush Redis) and watch database load. Add
single-flight and re-measure.

---

## Grill bank

### Round 1 · Recall

**1. Cache-aside vs write-through — state the failure mode of each.**

<details><summary>Answer</summary>

Cache-aside: the cache can be stale between the DB write and the cache delete, and
the double-write race can re-cache old data. Write-through: a partial failure (DB
write succeeds, cache write fails) leaves them inconsistent, and every write pays
cache latency. Neither is "correct" without an invalidation strategy.
</details>

**2. Name the three cache failure modes and their fixes.**

<details><summary>Answer</summary>

Stampede: a hot key expires and many requests hit the DB — fix with single-flight or
early probabilistic refresh. Penetration: requests for missing keys always miss — fix
with negative caching or a Bloom filter. Avalanche: many keys expire at once — fix
with jittered TTLs and warm-up.
</details>

**3. Why is LRU bad for a nightly full-table scan?**

<details><summary>Answer</summary>

A sequential scan touches every key once, so LRU evicts the entire working set and
replaces it with data that will not be read again. The cache ends up full of useless
entries and the hit rate collapses for real traffic. LFU or W-TinyLFU resists this
because scan keys are accessed only once.
</details>

**4. What is a hot key and how do you handle it?**

<details><summary>Answer</summary>

A key whose access rate exceeds what one cache node can serve. Handle it by
replicating the key across nodes with random suffixes, caching it in-process on every
app node, or splitting the value. The trade-off is that replicas can diverge, so the
staleness budget must be explicit.
</details>

**5. Why is a CDN cache key a security concern?**

<details><summary>Answer</summary>

If the key omits something that varies per user — an auth header, a tenant, a cookie —
the CDN will serve one user's response to another. Over-caching is a data leak;
under-caching (including everything) destroys the hit rate. `Vary` and explicit key
design must be audited.
</details>

### Round 2 · Apply

**6. Hit rate drops from 95% to 60%. Walk through what happens to the database.**

<details><summary>Answer</summary>

Miss rate goes from 5% to 40% — 8× the database read load. If the DB was at 40%
utilisation, it jumps past saturation; latency rises, connections queue, and the
increased latency makes requests hold connections longer, which increases concurrency
and makes it worse. The failure is a queueing cascade, not a linear slowdown. First
response: shed or queue at the edge, then find why the hit rate fell (eviction?
expiry? key change?).
</details>

**7. 10,000 requests hit an expired hot key simultaneously. Design the fix and its cost.**

<details><summary>Answer</summary>

Single-flight: one request takes a per-key lock, recomputes, and the rest wait for
the result (with a timeout). Cost: waiting requests add latency, and a lock failure
can stall the key — so use a short lock TTL and a fallback to stale data. Alternative:
serve stale-while-revalidate, returning the old value while one request refreshes.
</details>

**8. When is a cache a correctness risk rather than a performance tool?**

<details><summary>Answer</summary>

When a stale read changes behaviour: balances, inventory, permissions, seat
availability, anything where the user acts on the value. Also when a cache is used as
the source of truth (write-behind with no durable backing). The test: if the cached
value is 10 seconds old, does the user make a wrong decision?
</details>

**9. You need read-your-writes with a cache. Strategy and cost?**

<details><summary>Answer</summary>

Options: (a) write through and read from the cache (consistent, slower writes);
(b) version the key per user and read your own version; (c) route the user's reads to
the primary for N seconds after a write (sticky freshness); (d) invalidate on write
and accept a small window. Each costs either write latency, complexity, or a small
staleness window. For most apps, (c) with a 1–5 s window is the right trade.
</details>

**10. Redis is at `maxmemory` with `noeviction`. What happens to your app?**

<details><summary>Answer</summary>

Writes fail with an OOM error; reads continue. If your app treats a cache write
failure as fatal, it starts erroring; if it ignores it, you silently lose caching and
the DB takes the load. Neither is good. The design decision is explicit: choose an
eviction policy for a cache, and alert on eviction rate and memory headroom.
</details>

### Round 3 · Break

**11. Your cache is down. What does the system do, and what did you design wrong if it dies?**

<details><summary>Answer</summary>

Correct behaviour: degrade to the database with a circuit breaker, shed load if the
DB cannot take it, and serve stale data where possible. If the system dies, the
design assumed the cache was always available — a cache is an optimisation, not a
dependency. Mitigations: local fallback cache, request coalescing, and a load shedder
in front of the DB.
</details>

**12. A deploy changes the cache key format. What happens, and how do you ship it safely?**

<details><summary>Answer</summary>

Every key misses: hit rate goes to zero, the DB takes full load, and latency
collapses. Safe rollout: version the key prefix (`v2:`), dual-read (try v2, fall back
to v1), warm v2 in the background, then switch writes and expire v1. Never change a
key format in place.
</details>

**13. You cache a user's permissions for 1 hour. A user is demoted. What is the impact and the fix?**

<details><summary>Answer</summary>

They keep elevated access for up to an hour — a security incident, not a performance
issue. Fix: permissions are not a cache-aside candidate; invalidate on the role-change
event, use a short TTL (seconds), or check permissions at the authorisation layer
with a version/generation counter that the cache respects.
</details>

### Round 4 · Defend

**14. "Why not just cache everything forever and purge on write?"**

<details><summary>Answer</summary>

Because purge is unreliable across layers (browser, CDN, proxy, app, Redis) and a
missed purge is stale data forever. Unbounded TTL also grows memory until eviction
takes over, at which point you have LRU behaviour anyway. TTL is the backstop that
makes every other invalidation strategy safe: purge for freshness, TTL for
correctness.
</details>

**15. "Redis is fast, so why not use it as the primary database?"**

<details><summary>Answer</summary>

Because its durability model is a trade, not a guarantee: RDB loses minutes, AOF
`everysec` loses about a second, and `always` is slow. It also lacks the query,
constraint, and transactional machinery a primary store needs. It is an excellent
cache and a poor system of record — unless you have explicitly accepted the loss
window, which almost nobody has.
</details>
