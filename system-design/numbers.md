# The numbers sheet

Memorise this. Not because interviews reward trivia, but because every design
decision is an arithmetic claim: *this* cache saves *this* much latency for *this*
much memory, and *that* replica costs *this* much consistency. If you cannot do the
arithmetic, you are guessing and calling it architecture.

Ranges are honest — real hardware varies by an order of magnitude. Learn the
**order of magnitude and the ratio**, not the exact figure.

---

## 1 · Latency ladder

The classic "latency numbers every programmer should know", updated to
order-of-magnitude form. Ratios matter more than absolutes.

| Operation | Time | Mental model |
| --- | --- | --- |
| L1 cache hit | ~0.5 ns | free |
| Branch mispredict | ~5 ns | free |
| L2 cache hit | ~7 ns | free |
| Mutex lock/unlock (uncontended) | ~20 ns | free |
| Main memory (RAM) reference | ~100 ns | baseline "1 unit" |
| Compress 1 KB (Snappy) | ~2 µs | 20 units |
| Send 1 KB over 1 Gbps | ~8 µs | 80 units |
| Read 4 KB randomly from SSD | ~16–100 µs | ~1,000 units |
| Read 1 MB sequentially from RAM | ~250 µs | |
| Round trip within one datacenter | ~0.5 ms | |
| Read 1 MB sequentially from SSD | ~1 ms | |
| Disk seek (HDD) | ~2–10 ms | |
| Read 1 MB sequentially from HDD | ~5–20 ms | |
| Round trip US coast-to-coast | ~40–70 ms | |
| Round trip cross-continent (EU↔US) | ~80–150 ms | |
| Round trip to a satellite (GEO) | ~500–600 ms | |

**Derived facts to know cold**

- **RAM is ~100× faster than SSD**, and SSD is ~100–1000× faster than HDD for
  random reads. This is *the* reason caching works and the reason LSM trees exist.
- **Sequential beats random by 10–100×** on every medium. Design for sequential.
- **A cross-region round trip is ~100 ms.** Any design that makes N cross-region
  calls per request costs N × 100 ms. This single number kills most "just
  replicate globally" ideas.
- **Same-AZ is cheap (~0.5 ms), cross-AZ is ~1–2 ms, cross-region is ~50–150 ms.**
  Multi-AZ is the default for availability; multi-region is for latency and DR,
  and it costs you consistency.

## 2 · Network and protocol costs

| Thing | Cost |
| --- | --- |
| TCP handshake (3-way) | 1 RTT |
| TLS 1.2 handshake | +2 RTT |
| TLS 1.3 handshake | +1 RTT (0-RTT on resumption, with replay caveats) |
| DNS lookup (uncached) | 1 RTT to resolver + recursion |
| HTTP/1.1 keep-alive request | 1 RTT |
| HTTP/2 multiplexing | 1 RTT, streams share a connection |
| HTTP/3 (QUIC) | 0–1 RTT handshake, no TCP head-of-line blocking |
| Typical payload overhead | ~40–60 B per packet header; MTU ~1500 B |

**Implication:** first-byte latency is dominated by handshakes, not compute.
Connection reuse, keep-alive, and edge termination are worth more than a faster
server for small requests.

## 3 · Throughput reference points

Single-node, order-of-magnitude, commodity hardware. Use these to sanity-check any
capacity claim.

| System | Rough throughput | Notes |
| --- | --- | --- |
| Nginx static file | 10k–50k req/s per core | TLS terminates lower |
| Node/Go HTTP handler | 5k–50k req/s per core | depends on work per request |
| Postgres simple read | 5k–20k QPS | single row by PK, warm cache |
| Postgres write (single row, committed) | 1k–5k TPS | fsync-bound |
| Postgres with batching | 10k–50k rows/s | bulk insert |
| Redis | 100k–1M ops/s per node | single-threaded, pipelined |
| Kafka broker | 100s of MB/s, ~1M small msgs/s per cluster | sequential disk |
| Elasticsearch | 1k–10k queries/s per node | depends on query |
| S3 GET | thousands/s per prefix | 3,500 PUT/s, 5,500 GET/s per prefix (scales with prefixes) |
| SSD IOPS | 50k–500k | NVMe |
| HDD IOPS | ~100–200 | seek-bound |

**Rules of thumb**

- **A single Postgres on decent hardware handles more than most startups need.**
  Do not shard until you have measured.
- **Vertical scaling is underrated.** Doubling a box is often cheaper than a
  distributed system's operational cost.
- **A 10× traffic spike is normal.** Design headroom for 2–3× average, and know
  how you would survive 10× (shed load, not crash).

## 4 · Availability math

| Nines | Downtime per year | Per month | Per day |
| --- | --- | --- | --- |
| 99% (two nines) | 3.65 days | 7.2 h | 14.4 min |
| 99.9% (three nines) | 8.77 h | 43.8 min | 1.44 min |
| 99.95% | 4.38 h | 21.9 min | 43 s |
| 99.99% (four nines) | 52.6 min | 4.38 min | 8.6 s |
| 99.999% (five nines) | 5.26 min | 26 s | 0.86 s |

**Serial vs parallel composition**

- **Serial:** `A_total = A₁ × A₂ × …` — chaining dependencies *multiplies* failure.
  Ten services at 99.9% in series = 99.0%.
- **Redundant (parallel):** `A_total = 1 − (1 − A₁)(1 − A₂)` — two independent
  99.9% replicas = 99.9999%.
- **The catch:** redundancy only helps if failures are *independent*. Shared
  dependencies (one database, one DNS, one config service) collapse the math.

## 5 · Time constants

| Window | Seconds |
| --- | --- |
| 1 minute | 60 |
| 1 hour | 3,600 |
| 1 day | 86,400 (≈ 10⁵) |
| 1 month | ~2.6 × 10⁶ |
| 1 year | ~3.15 × 10⁷ |

Memorise **86,400 s/day** and **2.6M s/month**. Almost every QPS estimate starts
there.

## 6 · Data sizes

| Item | Size |
| --- | --- |
| char / ASCII byte | 1 B |
| int32 / int64 | 4 B / 8 B |
| UUID | 16 B (36 B as text) |
| Timestamp | 8 B |
| Short text message | 100–300 B |
| Tweet (text + metadata) | ~300 B–1 KB |
| Web page HTML | 50 KB–2 MB |
| Thumbnail image | 10–50 KB |
| Photo (compressed) | 200 KB–5 MB |
| 1 min 1080p video (H.264) | ~50–100 MB |
| 1 hour 1080p video | ~3–7 GB |
| Row in a typical table | 100 B–1 KB |
| Log line | 200 B–1 KB |
| Metric sample | ~16 B |

**Powers of two:** 2¹⁰ ≈ 1 K, 2²⁰ ≈ 1 M, 2³⁰ ≈ 1 G, 2⁴⁰ ≈ 1 T, 2⁵⁰ ≈ 1 P.
For estimates, 10³/10⁶/10⁹ is fine — say which you mean.

## 7 · The estimation toolkit

The five numbers you will use in every design:

1. **QPS** = (daily active users × actions per user per day) / 86,400.
2. **Peak QPS** = average × 2–3 (traffic is not uniform; peaks are ~3–10× average
   for consumer products, ~1.5–2× for B2B).
3. **Storage/year** = writes/day × bytes/write × 365 × (1 + replication factor).
4. **Bandwidth** = QPS × bytes/response. Compare against NIC/egress limits.
5. **Working set** = the hot 10–20% of data. Cache that, not everything.

**Read:write ratio** drives architecture. 100:1 → cache and read replicas. 1:1 →
write path and partitioning matter more. Social feeds are read-heavy; logging is
write-heavy.

## 8 · Consistency and durability numbers

| Concept | What to quote |
| --- | --- |
| S3 durability | 11 nines (99.999999999%) — durability, not availability |
| Typical managed DB SLA | 99.9%–99.99% |
| Cross-region replication lag | 50 ms–several seconds |
| Async replica lag under load | ms to seconds, unbounded under pressure |
| Kafka default `acks` | `all` for durability, `1` for throughput |
| Redis persistence | RDB snapshots (minutes of loss) vs AOF `everysec` (~1 s loss) |
| fsync cost | ~0.1–10 ms depending on device |

**Quote the loss window, not the mechanism.** "We may lose up to 1 second of
writes" is a design statement. "We use AOF" is not.

## 9 · Cost intuition

- **Egress is the silent killer.** Cross-AZ traffic is often free or cheap; internet
  egress and cross-region are not. A chatty service across AZs can cost more than
  compute.
- **Idle capacity is the tax on reliability.** N+1 redundancy means paying ~2× for
  the same work. Say it out loud in a design review.
- **Storage is cheap; IOPS and requests are not.** S3 is cheap to store in and
  expensive to hammer.
- **Tail latency is a cost multiplier.** A p99 of 2 s means your retry budget,
  timeout, and thread pool are all sized for 2 s, not 50 ms.

## 10 · Little's Law and queueing (the one formula)

```
L = λ × W
```

- `L` = average number of requests in the system (in flight)
- `λ` = arrival rate (requests/sec)
- `W` = average time in system (sec)

Consequences you must be able to state:

- At 1,000 rps and 100 ms latency, you need **100 concurrent requests** of capacity.
- **Utilisation above ~70–80% makes latency explode** non-linearly. A system at 95%
  utilisation has queueing delay several times its service time. This is why
  "we have 20% headroom" is a reliability requirement, not waste.
- **Retries add load exactly when the system is already saturated** — the retry
  storm is a queueing phenomenon, not bad luck.
