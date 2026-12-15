# Ch 02 · Requirements and back-of-envelope estimation

> Part 0 · Method · ~90 min · Prereq: ch01

## Why this matters

Every architecture decision is an arithmetic claim. "We need a cache" means "the
working set is small enough to hold and the hit rate justifies the memory." "We need
to shard" means "one node cannot hold the writes." If you cannot do the arithmetic,
you are guessing and calling it architecture.

Estimation is also the fastest way to *bound* a design: one division often decides
whether you need a distributed system at all.

## The model

### Requirements, in two layers

**Functional** — what the system does, as user stories with a scale attached:

> "A user posts a photo (2 MB), 2 per day, 50M DAU."

**Non-functional** — the constraints that shape the architecture:

| Dimension | Question to ask | Typical answer |
|---|---|---|
| Latency | What is the p99 budget? | 100 ms API, 50 ms typeahead |
| Throughput | Peak QPS? | 2–3× average |
| Consistency | How stale can a read be? | seconds for feeds, zero for money |
| Availability | What downtime is acceptable? | 99.9%–99.99% |
| Durability | What loss is acceptable? | RPO seconds to hours |
| Cost | What is the budget per request? | often unstated — ask |
| Compliance | Data residency, PII, retention? | varies |

### The estimation chain

Run it in this order; each step feeds the next.

```
DAU
 × actions per user per day
 = actions/day
 ÷ 86,400
 = average QPS
 × peak factor (2–3)
 = peak QPS
```

Then, separately:

```
writes/day × bytes per write = raw storage/day
 × 365 = storage/year
 × replication factor (2–3) = actual storage
 × (1 + index overhead ~0.2) = billed storage
```

Then:

```
QPS × bytes per response = bandwidth (compare to NIC/egress)
```

And the one people forget:

```
working set = the hot 10–20% of data → that is your cache size
```

### Read:write ratio is an architectural fork

- **100:1** (URL shortener, feed, product catalogue) → cache-first, read replicas,
  denormalise.
- **1:1** (chat, logging, IoT) → write path first; partitioning, batching, queues.
- **1:100** (metrics, telemetry) → ingest pipeline, columnar storage, sampling.

State the ratio early. It decides more than any other single number.

### Working set vs total data

Caching is economical when the hot set is small. A 10 TB dataset with a 200 GB
working set is a caching problem. A 10 TB dataset with a uniformly random 10 TB
working set is a partitioning problem — no cache will save you.

### Fermi decomposition

When you have no data, bound it:

1. Bound low and high with a defensible assumption.
2. Take the geometric middle.
3. State the error bar.
4. Say which assumption, if wrong, changes the design.

> "Between 10k and 1M DAU — call it 100k, ±1 order of magnitude. The design is
> unchanged across that range because one Postgres handles it; it changes at ~10M."

### Growth

Design for 12–18 months, not 10 years. State the assumption out loud: "at 3×
annual growth, this design holds for 18 months, then we shard." Designing for 10
years produces a system you cannot afford to operate today.

## Numbers to hold

| Thing | Value |
|---|---|
| Seconds per day | 86,400 |
| Seconds per month | 2.6M |
| Peak factor | 2–3× average (consumer), 1.5–2× (B2B) |
| DAU/MAU | 20–50% typical |
| Tweet | 300 B |
| Photo | 1 MB |
| 1 min 1080p video | ~75 MB |
| Row | 100 B–1 KB |
| Replication factor | 3 |
| Index overhead | ~20–30% |

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Precision vs speed | 2-minute order-of-magnitude estimate | 20-minute precise model |
| Design for peak vs average | Provision for peak (simpler, expensive) | Autoscale from average (cheap, slow) |
| Over- vs under-provision | Headroom 30–50% | Tight, accept degradation |

## Traps

- **Forgetting replication and indexes** in storage math — multiply by 2–3×.
- **Confusing QPS with concurrency.** 1,000 rps at 100 ms needs 100 in flight, not 1,000.
- **Estimating users instead of actions.** Users do not hit your API; actions do.
- **No units.** "2 TB" — per day or per year? "Fast" — how fast?
- **Assuming uniform traffic.** Traffic is diurnal; the peak is what breaks you.
- **Quoting a number you cannot derive.** If you cannot show the arithmetic, drop it.

## Build

Estimate storage, QPS, bandwidth, and monthly cost for a photo-sharing app at 10M
DAU. One page. All arithmetic visible. Flag every assumption you guessed as a guess.
Then answer: at what DAU does this design stop working on one database?

---

## Grill bank

### Round 1 · Recall

**1. Give the estimation chain from DAU to peak QPS.**

<details><summary>Answer</summary>

DAU × actions per user per day = actions/day; ÷ 86,400 = average QPS; × peak factor
(2–3) = peak QPS. The two places people go wrong are forgetting the peak factor and
estimating users instead of actions.
</details>

**2. Why multiply storage by 3 for replication?**

<details><summary>Answer</summary>

Because the durability and availability story is usually three replicas (or the
managed equivalent). The logical data size is not the billed size. Add index overhead
(~20–30%) on top, so the practical multiplier from raw payload to billed storage is
roughly 3.5–4×.
</details>

**3. What is the working set, and why does it decide whether caching helps?**

<details><summary>Answer</summary>

The working set is the subset of data actually accessed in a time window — typically
the hot 10–20%. If it fits in memory, a cache turns most reads into memory hits and
the database only sees the cold tail. If access is uniform over all data, the hit
rate is proportional to cache size over dataset size, and a cache buys almost
nothing.
</details>

**4. What does a 100:1 read:write ratio change about the architecture?**

<details><summary>Answer</summary>

It makes the read path the design: cache aggressively, add read replicas, denormalise
for read shape, and consider precomputing. The write path can be comparatively
naive. The inverse ratio (1:1) flips all of that toward batching, partitioning, and
queueing.
</details>

**5. What is a peak factor, and what is a reasonable value?**

<details><summary>Answer</summary>

The multiplier from average to peak traffic. 2–3× for consumer products with diurnal
patterns; 1.5–2× for B2B with business-hours usage. Viral events can exceed 10×,
which is why you design for graceful degradation rather than for 10× provisioned
capacity.
</details>

### Round 2 · Apply

**6. 50M DAU, 2 photos/day at 2 MB. Storage per year including 3× replication and 20% index overhead.**

<details><summary>Answer</summary>

50M × 2 = 100M photos/day. × 2 MB = 200 TB/day raw. × 365 = 73 PB/year. × 3
replication = 219 PB. × 1.2 = ~263 PB/year. Note: the index overhead applies to
metadata, not blobs, so in practice you would separate the two — blobs on object
storage with replication/erasure coding, metadata in a database. The arithmetic is
the point; the refinement is the senior answer.
</details>

**7. Same product: peak write QPS, and what it implies.**

<details><summary>Answer</summary>

100M writes/day ÷ 86,400 ≈ 1,160 writes/s average; × 3 peak ≈ 3,500 writes/s. That
is comfortably one well-provisioned Postgres for metadata, so the write path is not
the bottleneck — the 200 TB/day of blob storage is. The implication: decouple blob
upload from metadata write, use pre-signed URLs to object storage, and keep the
database transaction small.
</details>

**8. You estimate 5,000 QPS at 100 ms p99. How many concurrent requests, and what does that tell you?**

<details><summary>Answer</summary>

Little's Law: L = λW = 5,000 × 0.1 = 500 concurrent requests. With a 70% utilisation
target, you need capacity for ~715 concurrent — so size thread pools, connection
pools, and instance count for that, not for 5,000. Confusing QPS with concurrency is
the classic sizing error.
</details>

**9. The interviewer says "assume 1 billion users." What do you ask?**

<details><summary>Answer</summary>

"Are those registered or daily active, and what fraction is concurrent at peak?"
1B registered might be 50M DAU, which is a 20× difference in every downstream
number. Also: which region, and is the 1B a launch target or a 5-year one? The
number is a prompt, not a requirement — clarify before you design for it.
</details>

**10. Your storage estimate is 40 TB/year but the working set is 200 GB. What changes?**

<details><summary>Answer</summary>

Almost nothing about the architecture: 40 TB fits on a handful of nodes or one
managed database, and a 200 GB cache covers the hot path. The design is a single
primary with replicas and a cache — no sharding. This is the value of the working-set
calculation: it prevents you from building a distributed system for a problem that
fits on one box.
</details>

### Round 3 · Break

**11. Your traffic estimate is off by 10×. Which parts of the design survive?**

<details><summary>Answer</summary>

The parts that scale horizontally and statelessly: the API tier, the cache, the
object storage. What breaks: the single primary database, the synchronous
cross-region call, and anything with a fixed connection pool. So the design's
survivability is really a question of which components are elastic — which is why
you isolate state and keep the write path batchable.
</details>

**12. Your estimate says one database is enough, but the team wants to shard now. What do you say?**

<details><summary>Answer</summary>

Show the arithmetic: at current and 3× projected growth, one primary handles the
writes and the dataset fits with headroom. Sharding now buys nothing and costs
cross-shard queries, rebalancing, and operational complexity. Instead: add replicas,
add a cache, and define the shard key *now* so the migration is a known path rather
than a rewrite later.
</details>

**13. You have no traffic data at all. How do you produce a defensible number?**

<details><summary>Answer</summary>

Bound it: comparable product × market share, or users × plausible actions. State the
range and the middle, and — more importantly — state which design decisions are
insensitive to the error. If the design is the same at 10k and 1M DAU, the estimate's
precision does not matter. If it changes at 100k, that is the number to nail down.
</details>

### Round 4 · Defend

**14. "Your estimate has a ±50% error bar. Why should I trust it?"**

<details><summary>Answer</summary>

Because the design decisions are insensitive to that error. The choice between one
primary and a sharded cluster changes at ~10× my estimate, not ±50%. I am using the
number to locate thresholds, not to predict the future. Where a decision *is*
sensitive, I will say so and go measure.
</details>

**15. "Why not just design for 10× and be safe?"**

<details><summary>Answer</summary>

Because 10× provisioned capacity is 10× the cost and a distributed system you did not
need. Safety comes from elasticity and graceful degradation, not from permanent
over-provisioning. I would rather be correct at current scale with a known path to
10× than wrong at 10× with no idea what current scale costs.
</details>
