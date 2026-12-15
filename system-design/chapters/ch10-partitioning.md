# Ch 10 · Partitioning and sharding

> Part 2 · Distributed data · ~90 min · Prereq: ch09

## Why this matters

Sharding is the point where a database stops being a database and becomes a
distributed system you operate. It buys write scale and blast-radius reduction; it
costs cross-shard queries, rebalancing, and a permanent increase in operational
surface.

The two decisions that matter: **the shard key** and **how you rebalance**. Get the
key wrong and you have a hot shard; get rebalancing wrong and you have an outage
during growth.

## The model

### Why partition

- Data no longer fits on one node.
- Write throughput exceeds one primary.
- You want failure isolation (one shard down ≠ everything down).
- You need geographic locality.

If none of these is true, do not shard. Add replicas and a cache first.

### Strategies

| Strategy | Distribution | Range scans | Hot spots |
|---|---|---|---|
| Range | Ordered ranges | Efficient | Yes (monotonic keys) |
| Hash | Uniform by hash | No (scatter) | Rare, but hot keys remain |
| Directory | Lookup table | Depends | Manual |
| Composite | Hash then range | Within a shard | Balanced |

### Consistent hashing

Place nodes and keys on a ring; a key belongs to the next node clockwise. Adding a
node moves only the keys between it and its predecessor — about `1/N` of the keys.

**Virtual nodes** fix the load-balance problem: each physical node gets many ring
positions, so load evens out. Without them, random placement produces nodes with 2–3×
the average share.

**`hash(key) % N` is catastrophic**: changing N remaps almost every key, which means a
full data migration on every scale event.

### Hot partitions

| Cause | Example | Mitigation |
|---|---|---|
| Celebrity key | One user with 100M followers | Split the key, add a random suffix, or handle in a separate path |
| Monotonic key | Timestamp, auto-increment | Hash or prefix with a random bucket |
| Time-based key | `2026-12-15` | Add a shard suffix, or pre-split by time |
| Skewed access | 80% of reads on 5% of keys | Cache the hot set, replicate the key |

A hot *key* cannot be fixed by adding shards. It has to be split at the application
level.

### Secondary indexes

- **Local index** (per shard): each shard indexes its own data. Reads must scatter to
  all shards and merge. Writes are local and fast.
- **Global index** (partitioned by term): the index is sharded by the indexed value.
  Reads are direct; writes must update the index asynchronously, so it is stale.

Choose by read/write ratio and by whether you can tolerate stale search results.

### Rebalancing

- **Fixed partitions**: create many more partitions than nodes (e.g. 1,000) and move
  whole partitions. Simple, but partition count is a ceiling.
- **Dynamic splitting**: split a partition when it exceeds a size threshold. Flexible,
  needs coordination.
- **Never** rehash mod N.

### Resharding without downtime

```
1. Add new shards
2. Dual-write to old and new (or write new, backfill old→new)
3. Backfill historical data in batches
4. Shadow-read: compare old vs new
5. Cut reads over, monitor
6. Stop dual-write, decommission old
```

Every step must be reversible until step 6.

### Cross-shard operations

- **Scatter-gather**: query all shards, merge. Cost = p99 of the slowest shard.
- **Distributed join**: usually avoided by denormalising or co-locating.
- **Two-phase commit**: correct but blocking; last resort.

## Numbers to hold

- 1,000 shards × 100 GB ≈ 100 TB.
- Consistent hashing moves ~1/N of keys on a node change; `mod N` moves nearly all.
- Scatter-gather over 100 shards: latency ≈ max of 100, not average.
- Virtual nodes: ~100–1,000 per physical node for even load.
- Rebalancing bandwidth is often the bottleneck, not CPU.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Range vs hash | Efficient scans | Uniform distribution |
| Few large vs many small shards | Simple, coarse | Flexible, more metadata |
| Global vs local index | Fast reads, stale writes | Fast writes, scatter reads |
| Shard now vs later | Scale headroom | Complexity now, less later |

## Traps

- `hash(key) % N`.
- Monotonic shard keys.
- A shard key that is absent from the hot query → every query scatters.
- Ignoring the rebalancing plan until disks fill.
- Assuming adding shards fixes a hot key.
- Cross-shard transactions as the default.

## Build

Implement consistent hashing with virtual nodes. Measure key movement when adding a
node and compare against `mod N`. Then simulate a celebrity key and apply two
mitigations, measuring the distribution.

---

## Grill bank

### Round 1 · Recall

**1. Why is `hash(key) % N` catastrophic?**

<details><summary>Answer</summary>

Because changing N changes the modulus for every key, so almost all keys map to a
different shard. Scaling from 16 to 17 shards requires moving ~94% of the data.
Consistent hashing (or fixed partitions with a directory) moves only ~1/N.
</details>

**2. What do virtual nodes fix?**

<details><summary>Answer</summary>

Load imbalance from random ring placement. With one position per node, some nodes own
much larger arcs than others (2–3× variance). Giving each physical node many positions
(virtual nodes) averages the arcs out, producing even distribution and smoother
rebalancing.
</details>

**3. Local vs global secondary index — one line each.**

<details><summary>Answer</summary>

Local: each shard indexes its own rows; writes are local and fast, reads must scatter
to every shard and merge. Global: the index itself is sharded by the indexed value;
reads are direct, writes are cross-shard and asynchronous, so results are stale.
</details>

**4. Name three causes of a hot partition.**

<details><summary>Answer</summary>

A celebrity/hot key (one key gets a huge share), a monotonic key (timestamps or
auto-increment send all new writes to the last shard), and skewed access (a small set
of keys dominates reads). Time-based keys are a fourth.
</details>

**5. Why does scatter-gather latency follow the slowest shard?**

<details><summary>Answer</summary>

The coordinator must wait for all shards to respond before it can merge and return. If
any one shard is slow (GC, disk, overload), the whole request waits. So the p99 of a
100-shard query is roughly the p99 of the maximum of 100 shard latencies — much worse
than any single shard's p99.
</details>

### Round 2 · Apply

**6. Design a shard key for a chat app. Justify it against three failure cases.**

<details><summary>Answer</summary>

Shard by `conversation_id` (hashed). Failure cases: (a) a huge group chat is one hot
key — mitigate by splitting large conversations into sub-partitions or a dedicated
path; (b) a user's conversation list spans shards — maintain a per-user index table
sharded by `user_id`; (c) cross-shard message search — use a separate search index fed
by CDC. The key gives message ordering and locality within a conversation, which is
the dominant access pattern.
</details>

**7. One user is 40% of your traffic. Shard the key or shard the user?**

<details><summary>Answer</summary>

Neither, directly. A hot key cannot be spread by sharding the *key space*; you split
the key itself: replicate the value to N cache nodes with random suffixes, or partition
that user's data by a sub-key (e.g. `user_id + bucket`), or give the hot entity a
dedicated path. The general rule: hot-key mitigation is application-level splitting,
not more shards.
</details>

**8. You need "top 10 posts by likes" across 200 shards. Sketch the query and its cost.**

<details><summary>Answer</summary>

Each shard returns its local top 10 (index on likes, limit 10 — cheap), then the
coordinator merges 200 × 10 = 2,000 rows and takes the global top 10. Cost: 200
parallel queries, latency = slowest shard, and the merge is trivial. For high QPS,
precompute the global leaderboard incrementally instead.
</details>

**9. Reshard from 16 to 64 shards with zero downtime. Sequence it.**

<details><summary>Answer</summary>

(1) Provision 64 shards. (2) Enable dual-write (old and new) or write-new/backfill.
(3) Backfill historical data in key-range batches, resumable and rate-limited. (4)
Shadow-read: serve from old, compare with new, alert on mismatch. (5) Flip reads
per key range, monitoring error rate and latency. (6) Stop dual-write. (7) Keep old
shards read-only for a rollback window, then decommission.
</details>

**10. Your shard key is `created_at`. What happens at midnight?**

<details><summary>Answer</summary>

All writes for the new day land on one shard (the newest range), so one node takes the
entire write load while the others idle — a rolling hot spot. Fixes: prefix the key
with a random bucket or hash (`bucket = hash(id) % 16`), or use a composite key
`(bucket, created_at)`, and range-scan within buckets.
</details>

### Round 3 · Break

**11. A shard's disk fills and it goes read-only. What does the user see, and what do you do?**

<details><summary>Answer</summary>

Users whose keys live on that shard see write failures and possibly stale reads;
everyone else is fine — that is the blast-radius benefit of sharding. Immediate:
shed writes to that shard with a clear error, or redirect to a replica if it can take
writes. Short term: free space (expire data, compact). Long term: alert on disk
headroom per shard and rebalance proactively.
</details>

**12. During resharding, a dual-write to the new shard fails. What is the state of the system?**

<details><summary>Answer</summary>

The old shard has the write, the new shard does not — a divergence that will surface
when reads cut over. The design must either make dual-write transactional (hard), or
treat the new shard as derived and guarantee backfill/CDC catches up, with a
reconciliation check before cutover. Never cut over reads on a shard whose backfill
has not been verified.
</details>

**13. You shard by `user_id`, and a new feature needs "all users in a city." What breaks?**

<details><summary>Answer</summary>

The query does not contain the shard key, so it scatters to every shard — slow and
expensive, and it gets worse as you add shards. Options: build a secondary index
sharded by city, denormalise a city→users table, or use an analytics store for that
access pattern. This is the cost of choosing a shard key before knowing all the
queries — which is why ch07 comes first.
</details>

### Round 4 · Defend

**14. "Why not shard from day one so we never have to migrate?"**

<details><summary>Answer</summary>

Because sharding costs cross-shard queries, rebalancing, and a much harder debugging
story, and at day-one scale it buys nothing. The cheaper move is to *choose the shard
key now* and design the schema so it is shardable, then shard when a measured limit
arrives. Premature sharding is the most expensive form of preparation.
</details>

**15. "Consistent hashing is standard — why would you ever use range partitioning?"**

<details><summary>Answer</summary>

Because range partitioning supports efficient range scans and ordered iteration,
which many workloads need (time-series, leaderboards by score, "recent items"). Hash
partitioning destroys order. The cost of range is hot spots on monotonic keys, which
you mitigate with bucketing. The choice follows the query, not the fashion.
</details>
