# Ch 22 · Unique IDs, counters, and coordination

> Part 5 · Building blocks · ~90 min · Prereq: ch10, ch12

## Why this matters

IDs look trivial until you need them globally unique, roughly ordered, generated at
100k/s, and safe across clock skew and restarts. Counters look trivial until a single
row becomes a write bottleneck. Coordination looks like a solved problem until a paused
process writes after its lock expired.

These are small, sharp problems that appear in almost every design.

## The model

### ID requirements

| Property | Why it matters |
|---|---|
| Uniqueness | Correctness |
| Sortability | Index locality, pagination |
| Monotonicity | Ordering, cursor stability |
| Size | Storage, index width |
| Opacity | Do not leak volume or business data |
| Availability | Generation cannot be a SPOF |

No scheme gives all six. Pick the three that matter.

### The schemes

**UUIDv4** — 122 random bits.
- No coordination, globally unique.
- Not sortable → random B-tree inserts → page splits and write amplification.
- Fine as a public identifier, poor as a clustered primary key.

**UUIDv7 / ULID** — 48-bit millisecond timestamp + random bits.
- Lexicographically sortable, index-friendly.
- Reveals creation time (usually acceptable).
- The modern default for new systems.

**Snowflake** — `timestamp | machine_id | sequence`.
- 64-bit, sortable, ~4,096 IDs/ms per node.
- Requires clock discipline and unique machine IDs.

**Ticket server** — a central service hands out ranges.
- Simple, monotonic.
- SPOF and a network hop; range allocation amortises it.

**Database sequence** — simple, but a single write point and hard to shard.

### The Snowflake clock failure

If the clock steps backwards (NTP correction), the generator can emit a timestamp
earlier than a previously issued ID, producing duplicates or out-of-order IDs.

Fixes:

- Refuse to generate until the clock catches up (block, or return an error).
- Use a monotonic clock source for the delta.
- Detect rollback and bump the sequence or wait.

### Distributed counters

- **Single row**: correct, but a write hotspot — thousands of writes/s at best.
- **Sharded counters**: N rows, sum on read. Scales writes linearly, costs a read
  aggregation.
- **CRDT counters** (PN-counter): merge across regions without coordination, eventual
  convergence.
- **Approximate**: HyperLogLog for cardinality (~1.5% error, 12 KB), sampling for
  counts where "approximately 1.2M" is fine.

### Coordination services

etcd / ZooKeeper provide:

- Leader election
- Configuration and membership
- Distributed locks
- Watches

They are **metadata stores**: ~10k writes/s, small values, strong consistency. Putting
application data in them is a classic outage.

### Distributed locks, correctly

```
1. Acquire lease with TTL (e.g. 10s), get fencing token = revision
2. Do work, sending the token with every write
3. Storage rejects writes with token < highest seen
4. Release (or let the lease expire)
```

The pause problem: a process can be frozen (GC, VM migration) past the lease, another
process acquires the lock, and the original resumes and writes. Only fencing tokens
prevent the stale write.

## Numbers to hold

- Snowflake: 41-bit ms (~69 years), 10-bit machine, 12-bit sequence → 4,096/ms/node.
- UUIDv4: 122 random bits, 16 bytes.
- UUIDv7/ULID: 48-bit ms + random, 16 bytes, sortable.
- etcd ~10k writes/s.
- HyperLogLog ~1.5% error at 12 KB.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Random vs ordered ID | No coordination | Index locality |
| Central vs distributed | Simple, SPOF | Available, clock discipline |
| Exact vs approximate counter | Correct, hotspot | Cheap, error |
| Coordination vs lease | Correct, slow | Fast, weaker |

## Traps

- UUIDv4 as a clustered primary key.
- Snowflake without clock-rollback handling.
- Distributed lock without fencing.
- Application data in etcd.
- A single-row counter at high write rate.
- IDs that leak business volume (sequential order numbers).

## Build

Implement Snowflake with clock-rollback protection and a UUIDv7 generator. Benchmark
insert throughput into Postgres with each as the primary key. Then implement a sharded
counter and compare write throughput to a single row.

---

## Grill bank

### Round 1 · Recall

**1. Why is UUIDv4 bad as a primary key?**

<details><summary>Answer</summary>

It is random, so inserts land at random B-tree positions, causing page splits, cache
misses, and 2–5× write amplification. It also fragments the index. Use UUIDv7/ULID
(time-ordered) or a sequential key with a separate public ID.
</details>

**2. What happens to Snowflake when the clock steps backwards?**

<details><summary>Answer</summary>

The generator can produce an ID with a timestamp earlier than one already issued,
causing duplicates or out-of-order IDs. Fix: detect rollback and block until the clock
catches up, use a monotonic source, or bump the sequence within the last millisecond.
</details>

**3. Why is a distributed lock without a fencing token not a lock?**

<details><summary>Answer</summary>

Because the holder can pause past the lease, another process acquires the lock, and the
original resumes and writes — two writers believe they hold it. Fencing tokens make the
storage reject the stale holder's writes, which is the only defence across pauses.
</details>

**4. When is a coordination service the wrong tool?**

<details><summary>Answer</summary>

When you are storing application data or doing high-volume writes in it. etcd/ZooKeeper
are for metadata — election, config, locks — at ~10k writes/s. Using them as a database
makes consensus latency and capacity your bottleneck.
</details>

**5. What is HyperLogLog and when do you use it?**

<details><summary>Answer</summary>

A probabilistic cardinality estimator: ~1.5% error using ~12 KB regardless of set size.
Use it for unique visitor counts, distinct keys, and other "approximately how many"
questions where exactness is not worth the memory or coordination.
</details>

### Round 2 · Apply

**6. Design an ID generator for 100k IDs/s across 10 nodes, sortable.**

<details><summary>Answer</summary>

Snowflake: 64-bit `timestamp(41) | node(10) | sequence(12)`. 100k/s is ~100/ms, well
under 4,096/ms per node, so each node can generate independently. Assign node IDs via
config or a coordination service at startup; handle clock rollback by blocking. Sortable
by time, no coordination per ID.
</details>

**7. Why is a sequential order number a privacy/security problem?**

<details><summary>Answer</summary>

It leaks volume (competitors can estimate your order rate by ordering twice and
subtracting) and enables enumeration (IDOR-style access to other orders if authorisation
is weak). Use a random public ID alongside an internal sequential key, or a non-guessable
opaque identifier.
</details>

**8. Design an exact counter for 1B events/day. State the cost.**

<details><summary>Answer</summary>

1B/day ≈ 11.6k/s average, ~35k/s peak. A single row cannot take that; shard into N
counter rows (e.g. 64) keyed by `(event, shard)`, increment a random shard, and sum on
read. Cost: one extra aggregation per read and a reconciliation job; benefit: writes
scale linearly. For exactness at read time, cache the sum briefly.
</details>

**9. You need IDs that never reveal time. What do you use?**

<details><summary>Answer</summary>

Random opaque IDs (UUIDv4 or a random 128-bit token) as the public identifier, with a
separate internal ordered key for storage. You trade index locality for opacity; mitigate
by using the internal key as the clustered key and the random ID as a unique secondary
index.
</details>

**10. Design leader election for a cron job that must run exactly once per hour.**

<details><summary>Answer</summary>

Use etcd/consensus with a lease: each instance tries to acquire a lock for the hour
bucket (`job:hour:2026-12-15T10`); the winner runs, renews the lease, and releases.
Idempotency on the job's side effects covers the case where the lease is lost mid-run.
Alternatively, a queue with a single consumer and a dedup key.
</details>

### Round 3 · Break

**11. A node's clock jumps forward 1 hour, then back. What IDs does it generate?**

<details><summary>Answer</summary>

Forward: it generates IDs with a future timestamp, which are "ahead" of everyone else —
later IDs from other nodes sort before them. Back: it may generate duplicates or IDs
that sort before already-issued ones. Both break ordering. Fix: detect any large jump
and fail the node out of the generator, or use a monotonic clock for the delta.
</details>

**12. Your sharded counter sums to 5% less than the source of truth. Why?**

<details><summary>Answer</summary>

Likely lost updates from non-atomic increments, a shard that was unavailable during a
write, or double-counting avoidance dropping a retry that actually succeeded. Fix:
atomic increments per shard, an idempotent write path with event IDs, and a periodic
reconciliation against the source.
</details>

**13. The lock service is partitioned from half your nodes. Who can write?**

<details><summary>Answer</summary>

Only the side with quorum can acquire or renew leases. The minority side's leases expire
and it must stop writing — which is why the storage layer enforces fencing tokens: a node
that cannot reach the lock service but still holds an old token gets rejected. Without
fencing, the minority can write stale data.
</details>

### Round 4 · Defend

**14. "Why not just use a UUID and stop thinking about it?"**

<details><summary>Answer</summary>

Because the choice has a measurable cost: random UUIDs fragment B-tree indexes and
increase write amplification, which shows up as throughput loss at scale. UUIDv7 gives
you the same uniqueness with sortability, so there is no reason to accept the cost. "Stop
thinking" is how you inherit a performance problem you cannot explain.
</details>

**15. "Consensus is available — why not use it for IDs?"**

<details><summary>Answer</summary>

Because consensus costs a quorum round trip per ID — thousands per second, not hundreds
of thousands — and makes availability depend on a majority. IDs need to be generated
locally at high rate; Snowflake-style schemes get uniqueness from partitioning the space
(node + time + sequence) rather than coordinating.
</details>
