# Ch 08 · Storage engines

> Part 1 · Foundations · ~90 min · Prereq: ch07

## Why this matters

Every database is a bet about the shape of its workload. B-trees bet on reads; LSM
trees bet on writes. Knowing which bet your database made tells you why it behaves
the way it does under load, why compaction causes p99 spikes, and why "durable" is a
word with a price attached.

You will not implement a storage engine in your career. You will absolutely be
debugging one.

## The model

### Pages and the buffer pool

- Data is stored in fixed-size **pages** (4–16 KB), not rows.
- The **buffer pool** holds hot pages in memory; a miss is a disk I/O.
- The OS page cache sits underneath and is both a gift (free caching) and a hazard
  (double caching, unpredictable eviction).

### B-tree

```
         [ 50 | 100 ]
        /     |      \
   [10|30] [60|80]  [120|150]
```

- Balanced, high fan-out: depth 3–4 covers millions of rows.
- Point lookup: 3–4 page reads, usually cached.
- Range scan: efficient (leaf pages are linked).
- Writes: in-place update; page splits on overflow.
- **Bet: reads.** Excellent for OLTP.

### LSM-tree

```
write → WAL → memtable (memory) → flush → SSTable (sorted, immutable)
                                            ↓
                                      compaction (merge SSTables)
```

- Writes are sequential appends: very fast.
- Reads must check the memtable, then SSTables (newest to oldest), using **Bloom
  filters** and sparse indexes to avoid I/Os.
- Deletes are **tombstones** until compaction.
- **Bet: writes.** Excellent for ingest-heavy workloads.

### The three amplifications

| Amplification | Meaning | B-tree | LSM |
|---|---|---|---|
| Write | Bytes written per logical byte | Low–moderate | High (10–30× leveled) |
| Read | I/Os per logical read | Low | Moderate–high |
| Space | Disk used per logical byte | Low | Higher (old versions, tombstones) |

You can optimise two. Leveled compaction minimises space and read amplification at
the cost of write amplification; size-tiered does the reverse.

### WAL and durability

A write-ahead log records the change before it is applied. `fsync` forces it to
durable storage. The sequence:

```
write()  → OS buffer (not durable)
fsync()  → device (durable)
```

**`write()` without `fsync()` is not durable.** This is the single most important
sentence in the chapter. Group commit batches many transactions into one fsync to
amortise the cost.

### Columnar storage

- Values stored by column, not row → excellent compression and vectorised scans.
- Great for aggregation over few columns; terrible for single-row lookups.
- This is why OLAP engines are separate systems.

### Object storage semantics

- Flat namespace, no directories.
- **11 nines durability** — a durability claim, not availability.
- Strong read-after-write consistency (S3 since 2020), but **no rename**: a rename is
  copy + delete.
- Listing is expensive and eventually consistent in places; design keys so you never
  list.
- Multipart upload for large objects; lifecycle tiers for cost.

### Compaction

Background merging of SSTables. It is necessary and it is the source of:

- write amplification (the same data rewritten many times),
- p99 latency spikes (I/O contention),
- space amplification (tombstones and old versions waiting).

Mitigations: rate-limit compaction, schedule it off-peak, size the disk for the
amplification factor, or choose a compaction strategy that matches the workload.

## Numbers to hold

- Page 4–16 KB; B-tree depth 3–4.
- LSM write amplification 10–30× (leveled).
- SSD random read ~100 µs; sequential 1 MB ~1 ms.
- HDD seek 2–10 ms.
- fsync ~0.1–10 ms depending on device.
- S3: 3,500 PUT/s, 5,500 GET/s per prefix; scales with prefixes.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| B-tree vs LSM | Read-optimised, predictable | Write-optimised, compaction cost |
| Durability vs throughput | fsync every write | Group commit, bounded loss |
| Compression vs CPU | Smaller, slower | Faster, larger |
| Managed vs self-hosted | Less ops, less control | Control, on-call burden |

## Traps

- Assuming `write()` is durable.
- Ignoring compaction as a capacity and latency cost.
- Treating object storage like a POSIX file system.
- Assuming deletes free space immediately in an LSM.
- Forgetting that a secondary index is another structure to maintain.
- Benchmarking with a warm cache and calling it throughput.

## Build

Implement a toy KV store: WAL, in-memory map, flush to sorted SSTables, a Bloom filter
per SSTable, and a simple compaction. Measure write amplification and read I/Os as you
vary the flush threshold and compaction strategy.

---

## Grill bank

### Round 1 · Recall

**1. Why does an LSM tree beat a B-tree on write-heavy workloads, and what does it pay?**

<details><summary>Answer</summary>

LSM writes are sequential appends to a WAL and memtable, then immutable SSTables —
no in-place page updates or splits. It pays with write amplification from repeated
compaction, higher read amplification (checking multiple SSTables), and space
amplification from old versions and tombstones.
</details>

**2. Is a database that calls `write()` durable? Why or why not?**

<details><summary>Answer</summary>

No. `write()` copies into the OS page cache, which is lost on power failure. Durability
requires `fsync()` (or `O_DIRECT` plus device-level guarantees) to force data to
persistent media. This is why databases offer group commit and why "durable" and
"fast" are a trade.
</details>

**3. What is write amplification, and when does it become the bottleneck?**

<details><summary>Answer</summary>

The ratio of bytes physically written to bytes logically written. It becomes the
bottleneck when the device's write bandwidth is consumed by compaction rather than
user writes — typically at high sustained ingest with leveled compaction, where 10–30×
amplification can saturate an SSD.
</details>

**4. What is a tombstone, and why does it matter?**

<details><summary>Answer</summary>

A marker written on delete in an LSM tree, because the old value may still exist in
older SSTables. Reads must skip deleted keys until compaction removes both the
tombstone and the old value. Until then, deletes consume space and slow reads — which
is why "delete 1B rows" is an expensive operation, not an instant one.
</details>

**5. Why is object storage not a file system?**

<details><summary>Answer</summary>

No rename (copy + delete), no atomic directory operations, expensive listing, and
eventual consistency in some operations. It is a flat key-value store for immutable
blobs. Systems built on it (data lakes, backups) design keys so they never list or
rename.
</details>

### Round 2 · Apply

**6. You need range scans over 10 TB with high write volume. Which engine and why?**

<details><summary>Answer</summary>

A write-optimised store with ordered keys — LSM-based (RocksDB, Cassandra with
clustering columns, Bigtable-style). It absorbs high write volume sequentially while
keeping keys sorted for range scans. A B-tree would suffer page splits and write
amplification at that ingest rate.
</details>

**7. Compaction causes p99 spikes every hour. Name three mitigations and their costs.**

<details><summary>Answer</summary>

(1) Rate-limit compaction I/O — smoother latency, slower space reclamation.
(2) Schedule compaction off-peak — better tail latency at peak, but backlogs build if
traffic is always high. (3) Increase compaction parallelism or provision faster disks
— costs money. (4) Switch to a compaction strategy that matches the workload (e.g.
tiered for write-heavy) — changes amplification trade-offs.
</details>

**8. Your benchmark shows 50k writes/s but production does 5k. What did the benchmark miss?**

<details><summary>Answer</summary>

Probably durability: the benchmark skipped fsync, or used a warm cache, or wrote
sequentially to a fast local disk while production writes randomly over a network
volume. Also missing: compaction running concurrently, replication to replicas,
secondary index maintenance, and realistic payload sizes.
</details>

**9. Explain why a `DELETE FROM big_table` can take hours.**

<details><summary>Answer</summary>

It writes a tombstone or marks rows deleted, then must update every index, and in an
LSM the space is not reclaimed until compaction. In a B-tree it generates WAL, dirties
pages, and creates bloat that vacuum must later clean. The row count is not the cost;
the index maintenance and reclamation are.
</details>

**10. You store 1 KB rows with 4 indexes. How much does an insert actually write?**

<details><summary>Answer</summary>

Roughly 1 KB for the row plus one index entry per index (say 50–100 B each) plus WAL
(~1–2 KB) — call it 3–4 KB per logical 1 KB insert, before replication. With 3×
replication that is ~10 KB of network and disk per insert. Indexes are not free.
</details>

### Round 3 · Break

**11. Your database is "durable" but you lost 30 seconds of commits in a power failure. How?**

<details><summary>Answer</summary>

Group commit or `synchronous_commit=off`: the database acknowledges the transaction
after writing to the WAL buffer, and fsyncs in batches. A crash loses the un-fsynced
tail — up to the commit interval. This is a deliberate durability/throughput trade,
and the loss window should be documented, not discovered.
</details>

**12. A node's disk fills up overnight and the database stops. What was the design error?**

<details><summary>Answer</summary>

No capacity planning for amplification and growth: WAL retention, tombstones awaiting
compaction, old SSTables, and logs all consume space beyond the logical dataset. The
design error is sizing for data size instead of data size × amplification × retention,
and not alerting on disk headroom.
</details>

**13. You migrate from B-tree to LSM and reads get slower. Why, and what do you do?**

<details><summary>Answer</summary>

Reads now check the memtable plus multiple SSTables, so read amplification rises.
Mitigations: Bloom filters (skip SSTables that cannot contain the key), larger
memtables, fewer levels, compaction tuned to reduce overlap, and caching hot keys.
The migration traded read latency for write throughput — make sure that was the goal.
</details>

### Round 4 · Defend

**14. "Why not just use an SSD and forget storage engines?"**

<details><summary>Answer</summary>

Because the engine's access pattern still determines throughput: random 4 KB writes
cost far more than sequential writes even on NVMe, and amplification still multiplies
the bytes. A fast device raises the ceiling; it does not remove the difference between
a read-optimised and a write-optimised layout.
</details>

**15. "S3 has 11 nines durability, so we don't need backups."**

<details><summary>Answer</summary>

Durability protects against hardware loss, not against logical deletion, ransomware,
a bad migration, or an application bug that overwrites objects. Backups protect
against *you*. The correct statement is: S3 will not lose your bytes; your code can
still destroy them.
</details>
