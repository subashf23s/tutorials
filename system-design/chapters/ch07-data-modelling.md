# Ch 07 · Data modelling and choosing a datastore

> Part 1 · Foundations · ~90 min · Prereq: ch02

## Why this matters

Most bad architectures are a datastore chosen before the queries were written. The
database is the hardest thing to change later — data outlives code, and migrations
are where schedules go to die. Getting the model and the engine right buys you years;
getting them wrong buys you a rewrite.

## The model

### Model the queries, not the entities

Start with the access patterns, not the ER diagram:

```
1. Get user by id                      (point read, high QPS)
2. List a user's last 20 posts         (range read, paginated)
3. Count likes per post                (aggregate, high write)
4. Search posts by text                (relevance)
5. Feed of followed users, ranked      (fan-in, precomputed)
```

Each pattern implies an index, a key design, or a different engine. The schema is a
consequence of the queries.

### The families, honestly

| Family | Great at | Bad at | Example |
|---|---|---|---|
| Relational | Joins, transactions, constraints, ad-hoc queries | Horizontal write scale, huge blobs | Postgres, MySQL |
| Document | Aggregate reads, flexible shape, nested data | Cross-document joins, multi-doc transactions | MongoDB |
| Key-value | O(1) by key, extreme throughput | Any query that is not by key | Redis, DynamoDB |
| Wide-column | Huge write volume, known access paths | Ad-hoc queries, joins | Cassandra, HBase |
| Graph | Multi-hop traversals | Bulk scans, high write volume | Neo4j |
| Search | Relevance, inverted index, facets | Source of truth, transactions | Elasticsearch |
| Time-series | Append + range + downsampling | Updates, joins | Timescale, InfluxDB |
| Vector | Similarity search | Exact matching, updates | pgvector, Qdrant |
| Object | Blobs, cheap durable storage | Rename, listing, partial update | S3 |

### Normalisation vs denormalisation

- **Normalised**: one fact in one place. Writes are cheap and correct; reads need
  joins.
- **Denormalised**: precomputed copies. Reads are cheap; writes must update N copies,
  and drift is a correctness bug.

The rule: denormalise only where you can name the owner of the copy and the
mechanism that keeps it fresh (trigger, CDC, event, or scheduled rebuild).

### Keys

- **Natural** (email, ISBN) vs **surrogate** (auto-increment, UUID).
- **Partition key** determines distribution. Monotonic keys (timestamps, sequences)
  send all writes to one partition.
- **Composite keys** encode hierarchy: `(tenant_id, user_id)` gives tenant locality
  and per-tenant scans.

### Indexing

- B-tree index: O(log n) lookup, supports range and order.
- **Composite order matters**: `(a, b)` serves `a` and `a,b`, not `b`.
- **Covering index**: includes all columns needed, so the query never touches the
  table.
- **Partial index**: index only the rows you query (`WHERE status = 'open'`).
- **Cost**: every index slows writes and consumes storage. An index nobody queries is
  pure cost.

### Schema evolution

- **Additive changes** are safe: new nullable column, new table, new index
  concurrently.
- **Destructive changes** are not: drop/rename needs expand-contract (ch20).
- **Backfills** must be batched and resumable, not one giant `UPDATE`.

### When Postgres is enough

Almost always, until:

- write throughput exceeds a single primary (low tens of thousands of small writes/s),
- the dataset no longer fits on one node with headroom,
- you need a query shape Postgres cannot index (full-text at scale, vector at scale,
  massive time-series),
- or you need geographic write locality.

**Polyglot persistence** is a real cost: N systems, N consistency models, N backup and
on-call stories. Add a datastore when the pain is measured, not anticipated.

## Numbers to hold

- Row 100 B–1 KB; index ~10–30% of table size, ~10–20% write slowdown per index.
- Postgres ~5–20k simple reads/s, ~1–5k committed writes/s on one primary.
- B-tree depth 3–4 for millions of rows.
- Random UUID inserts: page splits, 2–5× write amplification vs sequential.
- 1M rows × 1 KB = 1 GB table + ~200–300 MB indexes.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Relational vs document | Integrity, joins, transactions | Flexible shape, aggregate reads |
| Normalise vs denormalise | Correct, write-cheap | Read-cheap, drift risk |
| One datastore vs polyglot | Operable, consistent | Specialised, complex |
| Sequential vs random keys | Index locality | No coordination, opaque |

## Traps

- Choosing a database before writing the queries.
- Denormalising without an owner for freshness.
- Random UUID primary keys at high write volume.
- An index per column "just in case."
- Assuming NoSQL means no schema.
- Adding a fourth datastore for a feature that one query could serve.
- Monotonic partition keys.

## Build

Take one product. Write its 8 hottest queries with expected QPS. Design the schema
and indexes to serve them, then list which query would force a different engine and
why. Finally, write the same schema as a document model and list what got harder.

---

## Grill bank

### Round 1 · Recall

**1. Why model queries before entities?**

<details><summary>Answer</summary>

Because the access pattern determines the key, the index, and often the engine. An
entity model tells you what data exists; a query model tells you how it is read and
written, which is what performance and scaling depend on. Two systems with identical
entities but different query mixes need different databases.
</details>

**2. What does a composite index on `(user_id, created_at)` serve, and what does it not?**

<details><summary>Answer</summary>

It serves queries filtering by `user_id` alone (prefix), and by `user_id` plus a range
or sort on `created_at`. It does not serve queries filtering only by `created_at`,
because `created_at` is not a prefix. Column order is the whole design.
</details>

**3. Why does a random UUID primary key hurt write throughput?**

<details><summary>Answer</summary>

Inserts land at random positions in the B-tree, causing page splits, cache misses, and
write amplification — often 2–5× the I/O of sequential inserts. It also fragments the
index. Fixes: time-ordered UUIDv7/ULID, a sequential key with a separate public ID, or
a hash-partitioned layout.
</details>

**4. When is denormalisation a correctness bug?**

<details><summary>Answer</summary>

When the duplicated copy can diverge and something reads the stale copy as truth —
counts, balances, permissions, inventory. It becomes a bug the moment no single
mechanism owns freshness. Performance denormalisation is fine if you can name the
writer and the update path; otherwise it is a latent inconsistency.
</details>

**5. What signals tell you Postgres is no longer enough?**

<details><summary>Answer</summary>

Sustained write throughput near the single-primary ceiling, dataset no longer fitting
with headroom, p99 dominated by vacuum/bloat or lock contention, or a query shape
Postgres cannot index well (large-scale full-text, vector, time-series). "We're a big
company" is not a signal; a measured bottleneck is.
</details>

### Round 2 · Apply

**6. Give the access patterns that make Cassandra right and Postgres wrong.**

<details><summary>Answer</summary>

Very high write volume (hundreds of thousands/s), append-heavy time-series or event
data, known query paths that map to a partition key, multi-datacenter write locality,
and tolerance for eventual consistency. Postgres is wrong there because a single
primary cannot take the write rate and cross-region writes are expensive. Cassandra
is wrong when you need joins, ad-hoc queries, or strong multi-row transactions.
</details>

**7. You have 4 datastores in one product. What did you buy and what did you pay?**

<details><summary>Answer</summary>

Bought: the right tool per access pattern — e.g. Postgres for transactions, Redis for
hot reads, Elasticsearch for search, S3 for blobs. Paid: four consistency models, four
backup/restore procedures, four failure modes, four on-call runbooks, and the
integration code that keeps them in sync (usually CDC plus a reconciliation job).
The cost is mostly operational, and it compounds.
</details>

**8. The team wants MongoDB for a billing ledger. Argue it.**

<details><summary>Answer</summary>

A ledger needs multi-row atomicity, strict constraints, and auditable, ordered
history. Document stores give you flexible shape — which a ledger does not want — and
weaker multi-document transaction guarantees under contention. Relational with a
double-entry table and serialisable (or carefully locked) transactions is the natural
fit. If you must use a document store, you are rebuilding constraints in application
code, which is exactly where money bugs live.
</details>

**9. Design the schema and keys for a multi-tenant SaaS with per-tenant queries.**

<details><summary>Answer</summary>

Shared schema with `tenant_id` as the leading column of every table and every
composite index: `(tenant_id, created_at)`. Queries always filter by tenant, so the
index gives per-tenant locality and prevents cross-tenant scans. Add row-level
security or a query guard so a missing `tenant_id` fails closed. For large or
regulated tenants, promote to schema-per-tenant or a dedicated database.
</details>

**10. You need "top 10 posts by likes" across 200M posts. Which engine and why?**

<details><summary>Answer</summary>

Not a naive `ORDER BY likes DESC` on the primary — that is a full scan plus sort.
Options: a materialised leaderboard maintained incrementally (Redis sorted set, or a
periodically recomputed top-N table), or a search/analytics engine with a precomputed
aggregate. The pattern is precompute, not query harder.
</details>

### Round 3 · Break

**11. Your denormalised counter drifts from the source of truth. How do you detect and repair it?**

<details><summary>Answer</summary>

Detect: periodic reconciliation job comparing the counter to `COUNT(*)` on a sample or
on a schedule, with an alert on drift beyond a threshold. Repair: recompute from the
source and overwrite, or replay events idempotently. Prevent: make the counter
eventually consistent by design and never use it for decisions that require
exactness.
</details>

**12. A schema migration drops a column that an old service version still reads. What happens?**

<details><summary>Answer</summary>

During a rolling deploy, old instances still running the previous version read a
column that no longer exists and start erroring — a partial outage that looks random
because only some instances are affected. This is why destructive changes follow
expand-contract: stop writing, stop reading, deploy everywhere, then drop.
</details>

**13. Your primary key is a sequential integer and you shard by `id % 16`. What breaks?**

<details><summary>Answer</summary>

Writes distribute by id, which is fine for spread but bad for range queries and for
"recent items" queries (they scatter across all shards). Also, adding a shard
reshuffles everything. And if ids correlate with time, a burst of new rows may still
concentrate on recent ids. The fix is a deliberate shard key (tenant, hash of a
natural key) and a rebalancing plan.
</details>

### Round 4 · Defend

**14. "Why not use one database for everything — it's simpler?"**

<details><summary>Answer</summary>

It is simpler, and it is the right default. I would only add a datastore when a
measured access pattern genuinely cannot be served — search relevance, vector
similarity, or write volume beyond the primary. The burden of proof is on the new
system: name the query it serves better, and the operational cost you are accepting.
</details>

**15. "NoSQL scales better — why are you using Postgres?"**

<details><summary>Answer</summary>

Because "scales better" is only true for the specific axis it was designed for —
usually write volume and horizontal partition tolerance. For joins, transactions,
constraints, and moderate scale, Postgres is faster to build on and far cheaper to
operate. I would move when I have measured a write ceiling, not because a benchmark
for a different workload looked impressive.
</details>
