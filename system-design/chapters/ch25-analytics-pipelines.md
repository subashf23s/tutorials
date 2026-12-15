# Ch 25 · Analytics and data pipelines

> Part 5 · Building blocks · ~90 min · Prereq: ch08, ch13

## Why this matters

The analytics system is where "the number" comes from — and where two teams discover
they have different definitions of "active user." It is also where cost quietly
explodes: storage is cheap, but scans, shuffles, and backfills are not.

A senior designer can trace a metric from an app event to a dashboard, name every
transformation, and say how fresh and how expensive it is.

## The model

### OLTP vs OLAP

| | OLTP | OLAP |
|---|---|---|
| Workload | Point reads/writes | Large scans and aggregations |
| Storage | Row-oriented | Column-oriented |
| Index | B-tree on keys | Zone maps, partitioning |
| Concurrency | Many small txns | Few big queries |
| Example | Postgres | Snowflake, BigQuery, ClickHouse |

Running analytics on the OLTP primary is the classic mistake: a single aggregation
scans the table, evicts the buffer pool, and holds an MVCC snapshot that blocks vacuum.

### Warehouse modelling

- **Fact table**: events or transactions (many rows, few columns, additive measures).
- **Dimension table**: descriptive attributes (users, products, dates).
- **Star schema**: fact + dimensions, denormalised for query speed.
- **Slowly changing dimensions**: track attribute history (type 1 overwrite, type 2
  versioned rows).

### Columnar storage

- Values stored by column → high compression (similar values adjacent) and vectorised
  scans.
- Reads only the columns the query needs — a huge win for wide tables.
- Terrible for single-row lookups and frequent updates.

### Partitioning and clustering

- **Partition** by date/tenant → prune entire partitions.
- **Cluster** within a partition by a high-cardinality key → skip blocks.
- The **small-file problem**: thousands of tiny files kill scan performance; compact
  regularly.

### Lake vs warehouse vs lakehouse

| | Lake | Warehouse | Lakehouse |
|---|---|---|---|
| Storage | Object store (Parquet) | Proprietary | Object store + table format |
| Schema | On read | On write | On write, open format |
| Cost | Cheap | Expensive | Cheap |
| Governance | Weak | Strong | Improving |

Lakehouse = object storage + Iceberg/Delta/Hudi for ACID, schema, and time travel.

### Ingestion

- **Batch**: nightly extracts. Simple, stale.
- **Micro-batch**: every few minutes. The pragmatic default.
- **Streaming**: seconds. More infrastructure, more correctness burden.
- **CDC**: read the database log (Debezium) instead of polling — no load on the primary,
  captures deletes.

### Batch processing

- Shuffle is the expensive part: joins and group-bys move data across the network.
- **Skew**: one key with most of the data stalls a task. Salt the key or split the
  hot partition.
- Idempotent, partitioned writes make reruns safe.

### Stream processing

- **Event time** vs **processing time**; **watermarks** bound how long to wait for late
  data.
- **Windows**: tumbling, sliding, session.
- **Exactly-once sinks**: transactional writes or idempotent upserts.
- Late data: allow lateness, side-output, or drop — decide explicitly.

### Data quality

- Schema contracts at ingest (reject or quarantine bad records).
- Freshness checks (is the partition for today present?).
- Volume anomaly checks (row count 10× normal).
- **Backfills** must be idempotent and not double-count.

### The metrics layer

One definition, one owner:

```
active_user := distinct user_id with >= 1 qualifying event in the window
```

Put it in a governed metrics layer (dbt, a semantic layer), not in 12 dashboards.

### Cost

- Storage cheap; **scans and shuffles expensive**.
- Partitioning and clustering are the main levers.
- Materialise expensive aggregates instead of recomputing per dashboard.
- Set retention: raw 90 days, aggregates forever.

## Numbers to hold

- Columnar compression 5–10× vs row.
- 1 TB scan at 1 GB/s ≈ 17 min.
- Files < 128 MB hurt; compact.
- Streaming latency seconds vs batch hours.
- A one-year backfill can take days.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Freshness vs cost | Streaming | Batch |
| Normalised vs wide | Consistent, join cost | Fast queries, rebuild cost |
| Lakehouse vs warehouse | Open, cheap, complex | Managed, expensive, simple |
| One pipeline vs domain-owned | Simple | Scalable, inconsistent |

## Traps

- Analytics on the OLTP primary.
- No partitioning → full scans.
- Schema changes with no contract.
- Exactly-once in the stream, non-idempotent sink.
- Definitions drifting between dashboards.
- Backfills that double-count.

## Build

Build an ELT pipeline: Postgres → CDC → Parquet in object storage → DuckDB/Spark → a
partitioned table. Add a data-quality check and a backfill job. Then break the schema
upstream and watch the pipeline fail loudly instead of silently.

---

## Grill bank

### Round 1 · Recall

**1. Why is a columnar store faster for aggregation?**

<details><summary>Answer</summary>

It reads only the columns involved, and values of the same type are stored contiguously,
so compression is high and scans are vectorised. A row store must read entire rows and
decompress irrelevant columns.
</details>

**2. What is the small-file problem?**

<details><summary>Answer</summary>

Many tiny files (from frequent small writes or streaming) cause per-file overhead —
open, list, metadata, and scan setup — that dominates query time. Compaction merges them
into larger files (target ~128 MB–1 GB).
</details>

**3. Event time vs processing time — why does it matter?**

<details><summary>Answer</summary>

Events arrive late or out of order, so processing time gives wrong windows. Event time
with watermarks lets you wait a bounded amount for late data and produce correct
aggregates, at the cost of latency.
</details>

**4. What is CDC and why use it over polling?**

<details><summary>Answer</summary>

Change Data Capture reads the database's log (binlog/WAL) to stream row changes. It
captures deletes, adds no query load to the primary, and has lower latency than polling.
Polling misses deletes and hammers the database.
</details>

**5. Why do two teams report different DAU?**

<details><summary>Answer</summary>

Because "active" is defined differently — different events, different windows, different
dedup, different time zones. Without a governed metric definition, each dashboard
encodes its own. The fix is a metrics layer with one owner and one definition.
</details>

### Round 2 · Apply

**6. Design the pipeline from app events to a DAU dashboard.**

<details><summary>Answer</summary>

App emits events → collector (Kafka) → stream or micro-batch job computes distinct users
per day (HyperLogLog or exact set for small scale) → partitioned table by date → dashboard
queries the aggregate. Freshness target determines batch vs streaming. The definition of
"active" lives in the metrics layer, not the SQL.
</details>

**7. You need 1-minute freshness for 1B events/day. Sketch it.**

<details><summary>Answer</summary>

1B/day ≈ 11.6k/s. Kafka → stream processor (Flink/Spark Structured Streaming) with
event-time windows and watermarks → upsert into a partitioned, indexed table (ClickHouse
or a warehouse with micro-batch). Use approximate distinct counts (HLL) to keep state
bounded. Cost is dominated by the streaming cluster and the write rate.
</details>

**8. Backfill 2 years of data without breaking the dashboard.**

<details><summary>Answer</summary>

Write to a shadow partition or table, idempotently keyed by `(entity, date)`, and swap the
partition into the main table atomically (or point the view at it). Do not overwrite live
partitions in place. Validate row counts and a few known metrics before the swap.
</details>

**9. Your warehouse bill tripled with stable data volume. Why?**

<details><summary>Answer</summary>

Likely: unpartitioned scans, dashboards recomputing expensive aggregates on every load,
no clustering, retention of raw data forever, or a new pipeline writing many small files.
Audit query cost by user/dashboard; materialise the expensive ones and set retention.
</details>

**10. How do you handle late-arriving events in a daily aggregate?**

<details><summary>Answer</summary>

Use event-time windows with allowed lateness; when a late event arrives, recompute and
upsert the affected aggregate (idempotent by date/key). Alternatively, maintain a
"restatement" job that corrects the last N days. Decide how late is acceptable and drop
beyond it — explicitly.
</details>

### Round 3 · Break

**11. An upstream schema change renames a column. What happens to the pipeline?**

<details><summary>Answer</summary>

If there is no contract, the job either fails (good — loud) or silently reads nulls and
produces wrong metrics (bad — silent). Fix: schema registry with compatibility checks,
contract tests in CI, and a quarantine path for unparseable records.
</details>

**12. A backfill double-counts yesterday's revenue. How do you detect and fix it?**

<details><summary>Answer</summary>

Detect via reconciliation: compare the aggregate to the source of truth (payment ledger)
and alert on variance. Fix by making the backfill idempotent — write to a partition keyed
by date and replace, not append — then rerun. The prevention is idempotent, partitioned
writes as the default.
</details>

**13. Your streaming job is 40 minutes behind. What do users of the dashboard see?**

<details><summary>Answer</summary>

Metrics that look current but are 40 minutes stale — the worst failure mode because it is
invisible. Fix: expose freshness as a metric on the dashboard ("data as of ..."), alert on
consumer lag, and scale or shed. Never show a number without its timestamp.
</details>

### Round 4 · Defend

**14. "Why not just query the production database for analytics? It's the same data."**

<details><summary>Answer</summary>

Because the access patterns are incompatible: large scans evict the buffer pool, hold
long MVCC snapshots that block vacuum, and compete for I/O with user traffic. Analytics
belongs on a replica or a separate OLAP store. The "same data" argument ignores the cost
of reading it differently.
</details>

**15. "Streaming is more modern — why batch anything?"**

<details><summary>Answer</summary>

Because batch is cheaper, simpler to reason about, and easier to backfill and reprocess.
Streaming is worth its cost when freshness is a product requirement (fraud, live
dashboards, alerting). Most reporting can be 15 minutes to a day stale and nobody
notices.
</details>
