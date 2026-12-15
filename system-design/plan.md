# System Design — the curriculum

36 chapters, 8 parts. This is the source of truth: what each chapter covers, the
numbers you must know, the trade-offs you must be able to defend, the traps that
catch people, the grill questions I will ask, and the thing you build to prove it.

Read [`README.md`](./README.md) for the study loop, [`numbers.md`](./numbers.md) for
the arithmetic, [`grill.md`](./grill.md) for how a session runs.

**A note on the shape.** Chapters 01–13 are the spine. If you cannot do those
cold — estimate, cache, replicate, shard, transact, reach consensus — the case
studies in Part 6 are just storytelling. Do not skip ahead to "design Twitter."

---

## Part 0 · The method (01–03)

### 01 · The design conversation

**Outcome.** You can drive a 45-minute design discussion — requirements, API, data
model, high-level design, deep dive, bottlenecks — and you know what the
interviewer is actually scoring.

**Topics.**

- The canonical arc: scope → NFRs → API → data model → high-level → deep dive →
  failure → trade-offs. Time-boxes for a 45-minute session.
- Functional vs non-functional requirements. What "scope" actually means: who the
  users are, what they do, what you are *not* building.
- The API-first move: writing the 3–5 endpoints before the architecture. It exposes
  the read/write mix and the data shape earlier than any diagram.
- Back-of-envelope estimation as a *design tool*, not a performance: the estimate
  tells you whether you need sharding, a cache, or nothing.
- The "one diagram, three numbers, two trade-offs" rule for any answer.
- What interviewers score: structure, depth on one thing, awareness of failure,
  communication, and whether you can be wrong gracefully.
- Design docs and RFCs — the written version of the same arc.

**Numbers.** 45 min ≈ 5 scope / 5 estimate / 5 API+data / 10 high-level / 15 deep
dive / 5 wrap. Peak = 2–3× average. 86,400 s/day.

**Trade-offs.** Breadth vs depth (interviewers reward one deep dive over five
shallow components). Perfect design vs shipped design. Optimising for the stated
requirement vs the one you inferred.

**Traps.** Jumping to components before requirements. Designing for 100M users when
the prompt says 10k. Never asking a clarifying question. Drawing boxes with no
arrows labelled. Treating the interview as a quiz with one right answer.

**Grill.**
1. Walk me through your first five minutes on "design a URL shortener." What do you
   ask, in what order, and why?
2. You have 45 minutes and the interviewer says "go." What do you write first —
   diagram, API, or numbers? Defend the order.
3. How do you decide when to stop scoping and start designing?
4. The interviewer asks a question you know nothing about. What do you say?
5. Give me a design decision where the "correct" answer depends entirely on a
   requirement you were not given.
6. What does a *bad* design review look like, and what does the reviewer do wrong?

**Build.** Write a one-page design doc for a feature you actually use daily
(parking app, food delivery, calendar). Include requirements, one diagram, three
numbers, two trade-offs. Then have it grilled.

---

### 02 · Requirements and back-of-envelope estimation

**Outcome.** You can turn a vague prompt into a quantified constraint set in ten
minutes, and every number you state has visible arithmetic.

**Topics.**

- Functional requirements as user stories with a *scale* attached. Non-functional:
  latency, availability, durability, consistency, cost, compliance.
- The estimation chain: DAU → actions/user/day → QPS → peak QPS → storage/day →
  storage/year → bandwidth → working set → cache size → instance count.
- Read:write ratio and why it decides between cache-first and write-path-first.
- Working set vs total data: the 80/20 that makes caching economical.
- Growth: design for 12–18 months, not 10 years. State the assumption.
- Units discipline: bytes vs bits, GiB vs GB, 10³ vs 2¹⁰, per-second vs per-day.
- Fermi decomposition when you have no data: bound it high and low, take the
  geometric middle, state the error bar.
- Cost estimation: compute, storage, egress, requests. The line item people forget.

**Numbers.** 86,400 s/day; 2.6M s/month; peak ≈ 3× average; typical DAU/MAU ≈ 20–50%;
tweet 300 B; photo 1 MB; 1 min 1080p ≈ 75 MB; SSD random read 100 µs; cross-region
RTT 100 ms.

**Trade-offs.** Precision vs speed (an order-of-magnitude estimate in 2 minutes beats
a precise one in 20). Designing for peak vs average. Over-provisioning vs
under-provisioning cost.

**Traps.** Forgetting replication and index overhead in storage math (multiply by
2–3×). Confusing QPS with concurrent requests (Little's Law). Estimating users
instead of *actions*. Quoting a number without units. Assuming uniform traffic.

**Grill.**
1. 50M DAU, each posts 2 photos/day at 2 MB. How much new storage per year,
   including 3× replication? Show the arithmetic.
2. Same product: what is peak write QPS? What does that imply about your write path?
3. You estimate 5k QPS average. How many app servers, and what did you assume about
   latency and concurrency?
4. The interviewer says "assume 1 billion users." What do you ask before accepting
   that number?
5. Your storage estimate says 40 TB/year but the working set is 200 GB. What does
   that change about the design?
6. Give me a case where a 10× error in your estimate does *not* change the design.

**Build.** Estimate storage, QPS, bandwidth, and cost for a photo-sharing app at
10M DAU. One page, all arithmetic visible, three assumptions flagged as guesses.

---

### 03 · Non-functional requirements: SLOs, latency, and error budgets

**Outcome.** You can turn "it should be fast and reliable" into numbers with
consequences, and you can argue about them without hand-waving.

**Topics.**

- SLI vs SLO vs SLA. The SLI is a measurement; the SLO is a target; the SLA is a
  contract with a penalty. Never confuse them.
- Availability composition: serial multiplication, parallel redundancy, and why
  shared dependencies break the redundancy math.
- Latency as a distribution: p50/p90/p99/p999, why the average lies, and why the
  p99 is what your slowest user experiences on *every* request (tail amplification
  across fan-out).
- Throughput vs latency: the utilisation curve, the knee at ~70–80%, and why
  headroom is a feature.
- Little's Law: `L = λW`, concurrency sizing, and why retries at saturation are
  multiplicative.
- Error budgets: how they convert reliability into a release policy. Burn-rate
  alerting in one sentence.
- Durability vs availability: they are different promises, and S3's 11 nines is a
  durability claim.
- The "nines" conversation: what 99.99% costs, and why 100% is a bug, not a goal.

**Numbers.** 99.9% = 8.77 h/yr; 99.99% = 52.6 min/yr; 99.999% = 5.26 min/yr.
p99 tail amplification: 100 services at p99=1% → ~63% of requests hit a slow
dependency. Utilisation 80% → queueing delay ~4× service time; 90% → ~9×.

**Trade-offs.** Availability vs consistency (during partition). Latency vs cost
(more replicas, closer PoPs). Reliability vs velocity (error budget). Tail latency
vs simplicity (hedged requests cost 5–10% extra load).

**Traps.** Quoting an SLA as an SLO. Averaging latency. Claiming 99.99% while
depending on a 99.9% service in series. Alerting on causes instead of symptoms.
Treating the error budget as a suggestion.

**Grill.**
1. Your service depends on three services, each 99.95%. What is your ceiling, and
   what do you do about it?
2. p50 is 20 ms, p99 is 2 s. Is that a problem? For whom, and when?
3. A request fans out to 50 shards. Each has p99 = 10 ms. What latency do 1% of
   users see, roughly, and why?
4. You have a 99.9% SLO and burn 40% of the budget in a day. What happens next, and
   who decides?
5. Why is "five nines" usually a lie in a system with a shared database?
6. The product manager wants 100 ms p99 on a cross-region call. Reconcile that.

**Build.** Write an SLO document for one real service you use: 2–3 SLIs, targets,
measurement windows, error budget policy, and the alert thresholds. Then defend it.

---

## Part 1 · Single-node foundations (04–08)

### 04 · Scaling fundamentals and the stateless tier

**Outcome.** You can explain exactly what makes a tier horizontally scalable, and
you can design the layer that sits in front of it without creating a new SPOF.

**Topics.**

- Vertical vs horizontal scaling: cost curves, blast radius, and when vertical wins
  (most of the time, until it doesn't).
- Statelessness as a *property you design*: sessions, uploads, caches, and
  idempotency all leak state. Externalise each one.
- Load balancing: L4 vs L7, and what each can and cannot see. Algorithms: round
  robin, least connections, power-of-two-choices, consistent hashing, latency-aware.
- Health checks: liveness vs readiness, and the failure mode of a bad health check
  (mass eviction).
- DNS: TTL, caching, failover, geo-routing, and why DNS is a terrible load balancer
  but an excellent first hop.
- Anycast and global server load balancing: how a packet reaches the nearest PoP.
- Sticky sessions: when they are a crutch and when they are required.
- Autoscaling signals: CPU, queue depth, concurrency, custom metrics; cooldowns and
  thrash.
- The load balancer's own availability: pairs, anycast, and the control plane.

**Numbers.** L4 ~1–10M pps, L7 ~10–100k rps per node. Health check interval 5–10 s,
3 failures to evict. DNS TTL 30–300 s (lower = faster failover, more query load).
Connection reuse saves 1 RTT + TLS.

**Trade-offs.** L4 speed vs L7 insight. Sticky sessions vs statelessness. Aggressive
health checks (fast failover) vs flapping. Central LB vs client-side load balancing
(no SPOF, but every client needs the logic).

**Traps.** "We'll just add servers" without removing state. A single LB as the new
SPOF. Health checks that pass while the app is broken. Autoscaling on CPU when the
bottleneck is the database. Forgetting that the LB is also a shared dependency.

**Grill.**
1. What exactly must be true for a tier to scale linearly by adding instances? List
   the leaks.
2. L4 vs L7: which do you choose for gRPC, and why?
3. Your health check is `GET /health` returning 200. What can go wrong at 3 a.m.?
4. Power-of-two-choices vs round robin: what problem does it solve, and what does it
   cost?
5. You have 20 app servers behind one LB. Where is your SPOF now?
6. Autoscaling added 10 instances and p99 got worse. Explain.

**Build.** Take a stateful app (e.g. a Flask app with in-memory sessions and local
file uploads). Make it stateless: externalise session, upload, and cache. Document
each leak and its fix.

---

### 05 · Networking for designers

**Outcome.** You can reason about connection setup cost, protocol choice, and where
latency actually comes from — without being a network engineer.

**Topics.**

- The path of a request: DNS → TCP → TLS → HTTP → server → response. Which steps
  cost RTTs and which cost compute.
- TCP: handshake, slow start, congestion control in one paragraph, keep-alive,
  TIME_WAIT, connection pools.
- TLS: 1.2 vs 1.3 handshakes, session resumption, 0-RTT and its replay risk,
  certificate rotation.
- HTTP/1.1 (head-of-line blocking, domain sharding) → HTTP/2 (multiplexing, HPACK,
  one connection) → HTTP/3/QUIC (no TCP HOL, connection migration).
- WebSockets, SSE, long polling: when each is right for server push.
- gRPC vs REST vs GraphQL at the transport level: protobuf, HTTP/2 streams,
  deadlines, status codes.
- Proxies: forward vs reverse, service mesh sidecars, and the latency they add.
- Timeouts, keep-alive vs idle timeouts, and the mismatch that causes 502s.
- MTU, packet loss, and why a 1% loss can halve throughput (congestion control).
- Backpressure at the socket: TCP windows, write buffers, and slow consumers.

**Numbers.** TCP 1 RTT, TLS1.3 +1 RTT, TLS1.2 +2 RTT. Same-AZ RTT ~0.5 ms,
cross-region ~100 ms. MTU 1500 B; ~40–60 B header overhead. HTTP/2 default 100
concurrent streams. Typical keep-alive 60–120 s.

**Trade-offs.** HTTP/2 multiplexing vs one slow stream blocking the connection
(partially fixed in HTTP/3). WebSocket (stateful, harder to scale) vs SSE (simple,
one-way). gRPC efficiency vs browser support. Long timeout (fewer false failures,
slower recovery) vs short (fast failure, more retries).

**Traps.** Ignoring handshake cost for high-QPS small requests. Using HTTP/1.1 with
100 parallel connections. Setting client timeout > server timeout (or vice versa)
and creating retry storms. Assuming TLS is free. Forgetting that proxies terminate
and re-establish connections.

**Grill.**
1. A mobile client on 4G calls your API 20 times per screen. What does HTTP/2
   change, and what does HTTP/3 change?
2. Where does the first byte's latency go for a cold connection? Give the RTT
   breakdown.
3. When would you choose SSE over WebSockets, and what do you give up?
4. Your client timeout is 30 s, your LB idle timeout is 60 s, your app timeout is
   10 s. What failure does this produce?
5. Why can 1% packet loss cut throughput far more than 1%?
6. You add a service mesh. What did you gain, and what did you pay in latency and
   operational complexity?

**Build.** Instrument one real HTTP request end to end (`curl -w`, browser devtools,
`tcpdump` if you can). Break down time into DNS, connect, TLS, TTFB, transfer.
Write down where you would cut 50 ms.

---

### 06 · Caching

**Outcome.** You can place a cache at the right layer, choose the right pattern, and
explain exactly how it goes stale and how it stampedes.

**Topics.**

- The layers: browser → CDN → reverse proxy → application → local (in-process) →
  distributed (Redis/Memcached) → database buffer pool → CPU. Each has a different
  consistency and cost profile.
- Patterns: cache-aside (lazy), read-through, write-through, write-behind
  (write-back), refresh-ahead. Who owns the cache, and who owns the truth.
- Eviction: LRU, LFU, ARC, W-TinyLFU, TTL, and why LRU is wrong for scan-heavy
  workloads.
- Invalidation: TTL, explicit purge, versioned keys, write-through, event-driven
  invalidation. The two hard problems, and why "just expire it" is usually right.
- Stampede / thundering herd: request coalescing, single-flight, probabilistic early
  expiration, jittered TTLs.
- Hot keys, negative caching, cache penetration (querying nonexistent keys),
  cache avalanche (mass expiry).
- Consistency: read-your-writes with a cache, and the double-write problem.
- Redis specifics: data structures, persistence (RDB vs AOF), replication, cluster,
  eviction under `maxmemory`, and what happens when it's full.
- CDN design: PoPs, anycast, TTL vs purge, cache keys and Vary, signed URLs,
  origin shield, stale-while-revalidate.
- Client-side caching: `Cache-Control`, `ETag`, `If-None-Match`, 304s.

**Numbers.** Redis ~100k–1M ops/s/node, sub-ms. Memory ~$5–20/GB/month (managed).
CDN hit ratio 90–99% is normal for static; 60–80% for API responses. TTL 1 min–24 h.
Cache-aside miss costs one DB round trip (~1–10 ms) plus recompute.

**Trade-offs.** Freshness vs hit rate. Cache-aside (simple, stale window) vs
write-through (consistent, slower writes). Local cache (nanoseconds, per-node
staleness) vs distributed (network hop, shared). TTL (simple, blunt) vs event-driven
invalidation (precise, fragile).

**Traps.** Caching before measuring. No TTL (unbounded staleness and memory). Cache
stampede on cold start or mass expiry. Caching per-user data in a shared key.
Assuming Redis is durable. Double-write without ordering. Forgetting cache
invalidation on schema change.

**Grill.**
1. Cache-aside vs write-through: give me a workload where each is correct and the
   other is a bug.
2. Your hit rate drops from 95% to 60%. Walk me through what happens to the
   database, in order.
3. 10,000 requests hit an expired key simultaneously. Design the fix and state its
   cost.
4. When is a cache a *correctness* risk rather than a performance tool?
5. You need read-your-writes with a cache. What is your strategy, and what does it
   cost?
6. Why is LRU a bad policy for a nightly full-table scan, and what would you use?

**Build.** Add a two-layer cache (in-process + Redis) to a read-heavy endpoint.
Measure hit rate at each layer, then simulate a mass expiry and observe the DB load.
Write down the stampede protection you added.

---

### 07 · Data modelling and choosing a datastore

**Outcome.** You can pick a datastore from access patterns rather than fashion, and
model the schema so the hot queries are cheap.

**Topics.**

- Model the *queries*, not the entities. The access-pattern-first method.
- Families and what they are actually good at: relational (joins, transactions,
  constraints), document (aggregate reads, flexible shape), key-value (O(1) by key,
  no queries), wide-column (huge write volume, known access paths), graph
  (traversals), search (relevance, inverted index), time-series (append + range),
  vector (similarity), object storage (blobs).
- Normalisation vs denormalisation: the write-amplification vs read-amplification
  trade, and when to precompute.
- Keys: natural vs surrogate, composite keys, partition key choice, monotonic keys
  and hot spots.
- Indexing: B-tree index structure, composite index column order, covering indexes,
  partial/expression indexes, index-only scans, and the cost of every index on
  writes.
- Schema evolution: additive changes, backfills, dual-write, and the migration
  patterns that do not lock tables.
- When Postgres is the answer (very often) and the specific signals you have
  outgrown it.
- Polyglot persistence and its real cost: N systems, N consistency models, N backup
  stories.

**Numbers.** Row 100 B–1 KB; index adds ~10–30% storage and slows writes ~10–20% per
index. Postgres ~5–20k simple reads/s, ~1–5k committed writes/s. B-tree depth ~3–4
for millions of rows → 3–4 page reads. UUIDv4 random insert vs sequential key:
random causes page splits and ~2–5× write amplification.

**Trade-offs.** Flexibility (document) vs integrity (relational). Denormalised read
speed vs write complexity and drift. Fewer systems (operability) vs specialised
performance. Strong schema (safety) vs schema-less (velocity).

**Traps.** Choosing a database before writing the queries. Denormalising without an
owner for consistency. Random UUID primary keys at high write volume. An index per
column "just in case." Assuming NoSQL means no schema. Ignoring the operational
cost of the fourth datastore.

**Grill.**
1. Give me the access patterns that make Cassandra right and Postgres wrong.
2. You have a composite index on `(user_id, created_at)`. Which queries does it
   serve, and which does it not?
3. Why does a random UUID primary key hurt write throughput, and what are two fixes?
4. When is denormalisation a correctness bug rather than a performance choice?
5. You have 4 datastores in one product. What did you buy, and what did you pay?
6. The team wants MongoDB for a billing ledger. Talk them out of it — or don't.

**Build.** Take one product (e.g. a booking app). Write the 8 hot queries, then
design the schema and indexes to serve them. Then write the same schema in a
document store and list what got harder.

---

### 08 · Storage engines

**Outcome.** You can explain how a database stores and finds a row, why write-heavy
and read-heavy workloads want different engines, and what "durable" actually costs.

**Topics.**

- Pages, the buffer pool, and why the OS page cache is both a gift and a hazard.
- B-tree: structure, fan-out, point vs range reads, page splits, and why it favours
  reads.
- LSM-tree: memtable, WAL, SSTables, compaction, tombstones, and why it favours
  writes.
- Write amplification, read amplification, space amplification — pick two.
- WAL and fsync: what durability costs in latency, and group commit.
- Bloom filters and sparse indexes: avoiding disk reads you did not need.
- Columnar storage: compression, vectorised scans, and why OLAP is a different
  engine.
- Object storage semantics: flat namespace, 11 nines durability, strong read-after-
  write consistency (S3 since 2020), no rename, multipart upload, lifecycle tiers.
- File systems and block devices: what the database assumes about fsync and why
  that assumption breaks on some clouds.
- Compaction strategies: size-tiered vs leveled, and the latency spikes they cause.

**Numbers.** Page 4–16 KB. B-tree depth 3–4 → 3–4 I/Os per lookup (mostly cached).
LSM write amplification 10–30× with leveled compaction. SSD random read 100 µs,
sequential 1 MB ~1 ms. fsync ~0.1–10 ms. S3 PUT 3,500/s per prefix.

**Trade-offs.** B-tree (read-optimised, in-place, predictable) vs LSM (write-
optimised, compaction cost, range scans). Durability (fsync every write) vs
throughput (group commit). Compression vs CPU. Managed vs self-hosted.

**Traps.** Assuming a `write()` is durable before `fsync`. Ignoring compaction as a
capacity and latency cost. Treating object storage like a file system (no rename,
expensive listing). Assuming the buffer pool is the only cache. Forgetting that
deletes in an LSM are tombstones until compaction.

**Grill.**
1. Why does an LSM tree beat a B-tree on write-heavy workloads, and what does it pay?
2. Your database is durable because it calls `write()`. True or false, and why?
3. Explain write amplification and give me the workload where it becomes the
   bottleneck.
4. You need range scans over 10 TB with high write volume. Which engine, and why?
5. What breaks if you use S3 as a file system with rename-heavy semantics?
6. Compaction causes p99 spikes every hour. Name three mitigations and their costs.

**Build.** Implement a toy KV store with a WAL, an in-memory table, and periodic
flush to SSTables. Measure read/write amplification as you vary the flush threshold.

---

## Part 2 · Distributed data (09–13)

### 09 · Replication

**Outcome.** You can choose a replication topology, state its consistency guarantees
precisely, and describe what a client sees when the leader dies.

**Topics.**

- Single-leader: sync, async, semi-sync. Replication lag and its three anomalies:
  read-your-writes, monotonic reads, consistent prefix reads.
- Multi-leader: write conflicts, conflict resolution (LWW, version vectors, CRDTs),
  and the offline-first use case.
- Leaderless (Dynamo-style): quorums, `R + W > N`, sloppy quorum, hinted handoff,
  read repair, anti-entropy with Merkle trees.
- Failover: detection (heartbeat, lease), election, promotion, fencing tokens, and
  the split-brain window.
- Replication log formats: statement, WAL shipping, logical (row) replication, and
  trigger-based.
- Topology: chain vs fan-out, cross-region lag, and the cost of synchronous
  cross-region writes.
- Read scaling: replica reads and the staleness budget you must publish.
- Failover drills: what actually happens to in-flight writes.

**Numbers.** Cross-AZ RTT ~1–2 ms, cross-region ~100 ms. Async lag: ms normally,
seconds under load, unbounded during catch-up. Quorum write latency = slowest of
the quorum. Semi-sync = 1 sync replica → 1 cross-AZ RTT per write.

**Trade-offs.** Sync (durable, slow, lower availability) vs async (fast, lossy
window). Single-leader (simple, one write point) vs multi-leader (local writes,
conflicts). Quorum size: larger W = safer writes, slower; larger R = fresher reads,
slower.

**Traps.** Claiming strong consistency with async replicas. Forgetting that failover
loses the un-replicated tail. Assuming `R + W > N` is sufficient (it is not, without
read repair and monotonic writes). Promoting a lagging replica. No fencing token →
two leaders.

**Grill.**
1. With async replication, what exactly does a client lose when the leader dies, and
   how do you bound it?
2. `N=3, W=2, R=2`. Prove what consistency you get, and name the assumption that
   breaks it.
3. Design read-your-writes for a user who just updated their profile and is now
   hitting a lagging replica.
4. Two leaders accept conflicting writes. Walk me through resolution options and
   pick one for a shopping cart.
5. How do you prevent two nodes both believing they are primary?
6. Your replica is 30 seconds behind. What do you do — and what do you tell users?

**Build.** Run Postgres with one primary and one async replica. Kill the primary
mid-write, promote the replica, and measure the lost writes. Then repeat with
synchronous commit and measure the latency cost.

---

### 10 · Partitioning and sharding

**Outcome.** You can shard a dataset without creating hot spots, and you can
reshard without downtime.

**Topics.**

- Why partition: data size, write throughput, blast radius. Why not: complexity,
  cross-shard queries, rebalancing.
- Strategies: range, hash, directory/lookup, and composite (hash then range).
- Consistent hashing and virtual nodes: why it reduces movement to `1/N`, and the
  load-balance caveat.
- Hot partitions: celebrity keys, monotonic keys, time-based keys, and mitigations
  (salting, key prefixes, splitting the hot key, application-level fan-out).
- Secondary indexes: local (scatter-gather) vs global (partitioned index, async
  update).
- Rebalancing: fixed partitions vs dynamic splitting, and the "never hash mod N"
  rule.
- Resharding without downtime: dual-write, backfill, shadow read, cutover, and
  rollback.
- Cross-shard operations: distributed joins, scatter-gather aggregation, and
  two-phase commit as a last resort.
- Choosing a shard key: cardinality, uniformity, query locality, and immutability.

**Numbers.** 1,000 shards × 100 GB ≈ 100 TB. Scatter-gather over 100 shards = p99 of
the slowest shard. Consistent hashing moves ~1/N of keys on a node change; `mod N`
moves almost everything.

**Trade-offs.** Range (efficient scans, hot spots) vs hash (uniform, no scans).
Few large shards (simple, coarse) vs many small (flexible, more metadata).
Global index (fast reads, slow writes) vs local index (fast writes, scatter reads).

**Traps.** `hash(key) % N` — every node change reshuffles the world. Monotonic shard
keys (timestamps, auto-increment) → all writes to one shard. A shard key that does
not appear in the hot query → scatter-gather everywhere. Ignoring the rebalancing
plan until the disk is full.

**Grill.**
1. Design a shard key for a chat app. Justify it against three failure cases.
2. Why is `hash(key) % N` catastrophic, and what replaces it?
3. One user is 40% of your traffic. Shard the key or shard the user — what do you do?
4. You need "top 10 posts by likes" across 200 shards. Sketch the query and its cost.
5. How do you reshard from 16 to 64 shards with zero downtime? Sequence it.
6. Global vs local secondary index: pick one for a product search feature and defend
   the write cost.

**Build.** Implement consistent hashing with virtual nodes. Measure key movement
when adding a node, and compare against `mod N`. Then simulate a hot key and apply
salting.

---

### 11 · Transactions and isolation

**Outcome.** You can name the isolation level you need, the anomaly it prevents, and
the cost — and you can do a multi-service transaction without 2PC.

**Topics.**

- ACID, honestly: atomicity and durability are engine guarantees; isolation is a
  spectrum; consistency is your schema's job.
- Anomalies: dirty read, non-repeatable read, phantom, lost update, write skew,
  read skew.
- Isolation levels: read uncommitted, read committed, repeatable read, snapshot
  isolation, serialisable — and which anomaly each still permits.
- MVCC: versions, snapshots, vacuum/bloat, and long-running transactions.
- Locking: row locks, gap locks, deadlocks, lock ordering, and `SELECT FOR UPDATE`.
- Write skew and the doctor-on-call example — why "repeatable read" is not enough.
- Distributed transactions: 2PC (blocking, coordinator failure), 3PC (still
  blocking), and why nobody loves them.
- Sagas: choreography vs orchestration, compensating actions, and the semantics of
  "compensated" (it is not rollback).
- The outbox pattern and transactional messaging: how to publish an event exactly
  when the DB commits.
- Idempotency as the practical alternative to distributed atomicity.

**Numbers.** Local txn ~1–10 ms. 2PC adds 2× RTT + coordinator durability. Deadlock
retry 3–5 attempts with jitter. Outbox poll 100 ms–1 s. Saga compensation is
eventually consistent — state the window.

**Trade-offs.** Isolation (correctness) vs concurrency (throughput). 2PC (atomic,
blocking) vs saga (available, compensating). Pessimistic locks (simple, contention)
vs optimistic (fast, retries). Strong local txn + async propagation vs distributed
atomicity.

**Traps.** Assuming "repeatable read" prevents lost updates (it often does not).
Long transactions holding snapshots → bloat and vacuum lag. 2PC across services with
no coordinator HA. Sagas without idempotent compensations. Publishing events before
commit.

**Grill.**
1. Give me a write-skew scenario and the isolation level that stops it.
2. Why is 2PC considered dangerous, and what specifically fails?
3. Design a saga for "book flight + hotel + car." What happens if the car fails?
4. How do you guarantee an event is published exactly once relative to a DB commit?
5. Your saga compensation itself fails. Now what?
6. Repeatable read, snapshot isolation, serialisable — rank them by cost and name
   the anomaly each leaves open.

**Build.** Reproduce write skew in Postgres at repeatable read, then fix it with
`SERIALIZABLE` and with `SELECT FOR UPDATE`. Then implement an outbox table and a
poller that publishes events idempotently.

---

### 12 · Consistency and consensus

**Outcome.** You can state a consistency guarantee precisely, explain what consensus
buys and costs, and avoid the CAP trap.

**Topics.**

- The consistency spectrum: linearisable (strong) → sequential → causal → eventual.
  Session guarantees: read-your-writes, monotonic reads, monotonic writes,
  write-follows-reads.
- CAP, correctly: it applies only during a partition, and "C" means linearisable.
  PACELC as the better lens: even without partitions, latency vs consistency.
- Why "CP or AP" is a bad question (Kleppmann's argument).
- Clocks: wall clock vs monotonic, NTP skew, Lamport clocks, hybrid logical clocks,
  vector clocks, and why physical time is not a total order.
- Consensus: the problem (agree on one value despite failures), quorum, terms,
  leader election, log replication, commit index. Raft in plain language.
- What consensus is *for*: leader election, config, distributed locks, metadata —
  not for every write.
- Fencing tokens: why a lock without a fencing token is not a lock.
- CRDTs: when conflict-free merges beat coordination (counters, sets, text), and
  their metadata cost.
- Split-brain, network partitions, and the minority-write problem.

**Numbers.** Raft write = 1 RTT to quorum + fsync (a few ms in-region, ~50–100 ms
cross-region). etcd/ZooKeeper: ~10k writes/s, designed for metadata not data.
Vector clocks grow with actor count. NTP drift ~ms to seconds.

**Trade-offs.** Linearisable (simple to reason about, slow, unavailable in a
partition) vs eventual (fast, always available, complex for the app). Consensus per
write (correct, expensive) vs consensus for metadata only (fast, requires careful
design). CRDT (no coordination, bigger payloads) vs server-side merge (smaller, needs
a leader).

**Traps.** Saying "we're CP" without saying what you do during a partition. Using
wall clocks for ordering. Distributed locks without fencing. Assuming a quorum
prevents stale reads without read repair. Consensus for high-volume data writes.

**Grill.**
1. State what linearisability means in one sentence a product manager would accept.
2. CAP says pick two. Why is that misleading? Give the PACELC version.
3. Design a distributed lock that cannot be violated by a paused process.
4. Walk me through a Raft write from client to commit, naming each RTT.
5. You need a globally consistent counter at 1M ops/s. Is consensus the answer?
6. Where would you use a CRDT, and what does it cost you in storage and complexity?

**Build.** Implement a minimal Raft (or run etcd and trace a write). Then build a
lock service and demonstrate the failure it has without fencing tokens.

---

### 13 · Messaging and streaming

**Outcome.** You can design an event pipeline with a stated delivery guarantee,
ordering model, and backpressure strategy — and you know when a queue is the wrong
tool.

**Topics.**

- Queue vs log: work distribution vs replayable ordered stream. When each is right.
- Delivery semantics: at-most-once, at-least-once, exactly-once (and why exactly-once
  is really "effectively once" — idempotent consumers + dedup).
- Kafka model: topics, partitions, offsets, consumer groups, rebalancing, retention,
  compaction, `acks`, `min.insync.replicas`.
- Ordering: per-partition only. Choosing a partition key to preserve the ordering
  that matters.
- Consumer design: idempotency keys, dedup windows, poison messages, DLQ, retry
  topics with backoff.
- Backpressure: bounded queues, consumer lag as a signal, load shedding vs buffering.
- Event-driven architecture: events vs commands, schema evolution, schema registry,
  event versioning.
- CQRS and event sourcing: the read-model rebuild, the audit benefit, and the
  operational cost.
- CDC: log-based (Debezium) vs polling, and how to keep a derived store in sync.
- Stream processing: windows (tumbling, sliding, session), event time vs processing
  time, watermarks, late data, exactly-once sinks.
- Outbox → log → consumer as the default reliable pipeline.

**Numbers.** Kafka broker: 100s MB/s, ~1M small msgs/s per cluster; partition count
limits parallelism. Default retention 7 days. Consumer lag in messages/seconds.
Rebalance pauses consumption (seconds). `acks=all` costs one extra RTT to ISR.

**Trade-offs.** Queue (simple, no replay) vs log (replay, ordering, more ops). At-
least-once (simple, needs idempotency) vs exactly-once (complex, still needs
idempotency at the edges). More partitions (parallelism) vs more overhead and longer
rebalances. Sync consumers (backpressure, coupling) vs async (decoupling, lag).

**Traps.** Assuming global ordering. Exactly-once without idempotent side effects.
Unbounded queues that hide overload until OOM. Poison message blocking a partition.
Publishing before commit. Schema change breaking old consumers. Treating consumer
lag as a monitoring nicety rather than the primary health signal.

**Grill.**
1. At-least-once vs exactly-once: what does the consumer actually have to implement?
2. How do you guarantee ordering for one user's events across 12 partitions?
3. A poison message blocks a partition. Walk me through your recovery.
4. Design an outbox → Kafka pipeline that never double-charges a customer.
5. Your consumer lag grows 10× overnight. What are the possible causes, in order of
   likelihood?
6. When is a queue the wrong choice, and what do you use instead?

**Build.** Run Kafka, produce 1M events, consume with a group, kill a consumer
mid-batch, and prove no data loss with an idempotent consumer. Then add a DLQ and a
retry topic.

---

## Part 3 · Interfaces and traffic (14–17)

### 14 · API design

**Outcome.** You can design an API that survives versioning, retries, pagination,
and hostile clients — and you can choose between REST, gRPC, and GraphQL on
evidence.

**Topics.**

- Resource modelling: nouns, identifiers, hierarchy, and the actions that do not fit
  CRUD.
- Status codes and error contracts: problem+json, machine-readable codes, retry
  hints, correlation IDs.
- Pagination: offset (simple, drifts, slow at depth) vs cursor/keyset (stable, fast,
  no random access). Choosing and documenting.
- Filtering, sorting, sparse fieldsets, and the query-complexity budget.
- Versioning: URL, header, media type. Backward-compatible evolution (additive only)
  and the deprecation policy.
- Idempotency: idempotency keys, request fingerprinting, TTL on the key store, and
  what happens on a retry with a different body.
- Rate limiting and quotas as part of the contract (`429`, `Retry-After`,
  `X-RateLimit-*`).
- gRPC: protobuf, streaming modes, deadlines, status codes, and where it wins
  (internal, low-latency, typed).
- GraphQL: the N+1 problem, DataLoader, persisted queries, depth/complexity limits,
  and why public GraphQL needs a cost model.
- Webhooks: signing, retries with backoff, ordering caveats, and the endpoint you
  expose to receive them.
- API gateway and BFF: aggregation, auth termination, and the "gateway becomes a
  monolith" trap.

**Numbers.** Keyset pagination is O(log n) with an index; offset is O(offset). 429
with `Retry-After` beats silent throttling. Idempotency key TTL 24 h is typical.
gRPC payloads ~30–50% smaller than JSON. Webhook retry: 5–10 attempts over 24 h.

**Trade-offs.** REST (universal, cacheable) vs gRPC (fast, typed, poor browser
support) vs GraphQL (flexible, hard to cache and rate-limit). Offset pagination
(simple, jump-to-page) vs cursor (stable, no page numbers). Chatty API (simple
server) vs aggregate endpoint (fast client, coupled server).

**Traps.** Breaking changes behind a minor version. Non-idempotent POST with retries.
Offset pagination on a live feed. GraphQL without depth limits. Webhooks without
signature verification. Error responses that leak internals.

**Grill.**
1. Design the API for a "like" action. Make it idempotent and explain how.
2. Offset vs cursor pagination for an infinite feed — pick one and defend it.
3. A client retries a POST with the same idempotency key but a different body. What
   do you return?
4. When is GraphQL the wrong choice for a public API?
5. How do you version an API without forking your codebase?
6. Design a webhook delivery system: signing, retries, ordering, and what the
   receiver must do.

**Build.** Write an OpenAPI spec for one service with cursor pagination, idempotency
keys, and a problem+json error contract. Then implement the idempotency middleware.

---

### 15 · Rate limiting, load shedding, and admission control

**Outcome.** You can protect a system from its own success: limit fairly, shed
gracefully, and keep latency bounded under overload.

**Topics.**

- Why limit: abuse, fairness, cost, and protecting shared dependencies.
- Algorithms: fixed window (boundary burst), sliding window log, sliding window
  counter, token bucket (burst + rate), leaky bucket (smoothing), GCRA.
- Distributed rate limiting: Redis counters with atomic Lua, the race condition,
  approximate limits, and per-node local limits with a global budget.
- What to limit on: IP, user, API key, tenant, endpoint, cost-weighted units.
- Fairness: per-tenant quotas, weighted fair queueing, and the noisy-neighbour
  problem.
- Load shedding: admission control, priority classes, rejecting early vs queueing,
  and the "shed to protect the many" principle.
- Circuit breakers: closed/open/half-open, thresholds, and per-dependency isolation.
- Bulkheads: separate pools per dependency so one slow call cannot starve the rest.
- Adaptive concurrency: AIMD, Little's Law-driven limits, and why a fixed thread
  pool is a latency bug.
- Hedged requests: cost vs tail-latency win, and when not to.

**Numbers.** Token bucket burst = bucket size; sustained = refill rate. Redis INCR
~100k ops/s. Sliding window log memory = requests per window. 429 with `Retry-After`.
Shedding at 80–90% utilisation is normal. Hedging adds 5–10% load for a large p99
reduction.

**Trade-offs.** Fixed window (cheap, bursty at boundaries) vs sliding (accurate,
more state). Global limit (fair, coordination cost) vs local (cheap, approximate).
Shed (fast failure, angry users) vs queue (smooth, latency explosion). Hedge (tail
win, cost).

**Traps.** Rate limiting after the expensive work. Per-node limits that multiply by
node count. No distinction between tenant tiers. Circuit breaker with no half-open
probe. Retries that bypass the limiter. Shedding without a Retry-After.

**Grill.**
1. Implement a distributed token bucket for 10k rps across 20 nodes. Where is the
   race, and how do you bound the error?
2. Fixed window allows 2× the limit at the boundary. Demonstrate and fix it.
3. Design fair rate limiting for a multi-tenant API where one tenant is 60% of
   traffic.
4. Your service is at 95% CPU. What do you shed first, and how do you decide?
5. Circuit breaker vs load shedder: what does each protect, and from whom?
6. When do hedged requests make things worse?

**Build.** Implement token-bucket and sliding-window limiters in Redis with Lua.
Load-test at 2× capacity and compare p99 and error rate with and without admission
control.

---

### 16 · Identity, authentication, and authorisation

**Outcome.** You can design a secure identity layer and a multi-tenant authorisation
model, and you can explain the attack each decision prevents.

**Topics.**

- Authentication vs authorisation vs identity. Sessions vs tokens, and the revocation
  problem.
- Password storage: hashing (bcrypt/argon2), salting, cost factors, and why
  encryption is wrong here.
- OAuth 2.0 flows: authorization code + PKCE, client credentials, device flow; why
  implicit is dead; where the token lives and what XSS/CSRF do to it.
- OIDC: ID token vs access token, claims, validation, and key rotation (JWKS).
- JWT: structure, signing vs encryption, stateless trade-offs, revocation, and the
  `alg: none` class of bugs.
- Session management: cookies (`HttpOnly`, `Secure`, `SameSite`), rotation,
  fixation, idle vs absolute timeout.
- Authorisation models: RBAC, ABAC, ReBAC (Zanzibar-style), policy engines, and the
  "authorisation in the database query" problem.
- Multi-tenancy isolation: shared schema with tenant ID, schema-per-tenant,
  database-per-tenant — and the cost/isolation trade at each level.
- Service-to-service auth: mTLS, workload identity, short-lived credentials, and
  secret management (no secrets in env vars in prod).
- Encryption: at rest, in transit, envelope encryption, KMS, key rotation.
- Privacy: PII inventory, data minimisation, deletion (right to be forgotten) across
  backups and derived stores, audit logs.

**Numbers.** bcrypt cost 12 ≈ 250 ms; argon2id similar and tunable. Access token
TTL 5–60 min; refresh 7–30 days with rotation. JWT verification is local (no round
trip). mTLS handshake cost ~1 extra RTT at connection setup, amortised by pooling.
Tenant-per-database: 100s of tenants max, operationally.

**Trade-offs.** Stateless JWT (fast, no revocation) vs session store (revocable, one
lookup). Shared-schema multi-tenancy (cheap, noisy neighbour, one leak exposes all)
vs DB-per-tenant (isolated, expensive). Central policy engine (consistent, latency
hop) vs in-service checks (fast, drift).

**Traps.** Storing tokens in `localStorage` (XSS). Long-lived JWTs with no
revocation. Authorising in the UI only. Tenant ID taken from the request body instead
of the token. Secrets in environment variables and logs. Deletion that misses
backups and derived indexes. Rolling your own crypto.

**Grill.**
1. Design login for a mobile + web app. Where does the token live, and how do you
   revoke it?
2. Why is implicit flow dead, and what does PKCE actually protect against?
3. You need per-document permissions for 50M documents. Design the authorisation
   model.
4. Shared schema with `tenant_id` vs DB-per-tenant: choose for a B2B SaaS with 5,000
   customers and defend the cost.
5. A JWT is valid for 24 h and the user is fired. What happens, and how do you fix it?
6. GDPR deletion request arrives. Enumerate every place the data lives and the order
   you delete it in.

**Build.** Implement OAuth2 authorization-code + PKCE with a session cookie, then add
RBAC and a tenant-scoped query guard. Write the threat model for each endpoint.

---

### 17 · Search and recommendation infrastructure

**Outcome.** You can build a search system that is relevant, fresh, and affordable —
and you can explain why relevance tuning is an experiment, not a config.

**Topics.**

- The inverted index: terms → postings, positions, and why it is not a database scan.
- Analysis pipeline: tokenisation, normalisation, stemming, synonyms, n-grams,
  language handling.
- Ranking: TF-IDF → BM25, field boosts, recency, popularity, personalisation.
- Query types: boolean, phrase, prefix, fuzzy, faceted, geo.
- Elasticsearch/OpenSearch: mappings, analyzers, shards/replicas, refresh interval,
  and why "near real-time" means ~1 s.
- Indexing pipeline: source of truth → CDC/events → indexer → index. Reindex without
  downtime (alias swap).
- Autocomplete/typeahead: tries, FSTs, prefix indexes, popularity ranking, and
  latency budgets (<100 ms).
- Candidate generation → ranking → reranking as the universal recsys/search shape.
- Embeddings and ANN: vector similarity, HNSW/IVF, recall vs latency, hybrid search
  (BM25 + vectors + fusion).
- Evaluation: offline (nDCG, MRR, recall@k) and online (CTR, conversion), and why
  offline wins do not always ship.

**Numbers.** ES refresh 1 s default → index lag. Query latency target p99 < 200 ms.
Shard size 10–50 GB is the usual guidance. HNSW recall 95%+ at 1–10 ms per query
for millions of vectors. Reindex a 100 GB index in hours, not minutes.

**Trade-offs.** Relevance (complex ranking) vs latency. Freshness (short refresh) vs
indexing cost. Shard count (parallelism) vs overhead and rebalancing. Dense vectors
(semantic recall) vs sparse/BM25 (exact terms, explainability). Precompute rankings
(fast, stale) vs compute on read (fresh, expensive).

**Traps.** Using the search engine as the source of truth. Reindexing in place with
no alias. Ignoring analyzer mismatch between index and query. Tuning relevance on
your own queries. ANN without measuring recall. Unbounded facet cardinality.

**Grill.**
1. Why can't you just `LIKE '%term%'` on Postgres? Give the complexity and the fix.
2. Design typeahead for 10M queries/day with a 50 ms p99 budget.
3. You need fresh results within 5 seconds of a document change. Design the pipeline.
4. BM25 vs embeddings: when does hybrid search beat both?
5. How do you reindex 500 GB with zero downtime and no relevance regression?
6. Your offline nDCG improved 10% but CTR dropped. What happened?

**Build.** Index 100k documents into Elasticsearch with a custom analyzer, implement
BM25 search plus a prefix typeahead, then add an HNSW vector index and compare
recall@10 and latency against BM25.

---

## Part 4 · Reliability and operations (18–21)

### 18 · Resilience patterns

**Outcome.** You can design a system that degrades predictably instead of collapsing
— and you can name the specific feedback loop that turns a small failure into an
outage.

**Topics.**

- Failure domains: process, node, rack, AZ, region, dependency, and the difference
  between *independent* and *correlated* failure.
- Timeouts: deriving them from latency distributions (p99 × 1.5, not a round
  number), per-hop budgets, and deadline propagation.
- Retries: exponential backoff, full jitter, retry budgets (cap retries at ~10% of
  traffic), and why retries at saturation are a multiplier.
- Circuit breakers: threshold, half-open probe, per-dependency state, and the
  cold-start problem.
- Bulkheads: isolated pools per dependency, and thread-pool vs semaphore isolation.
- Graceful degradation: cached/stale responses, feature-level fallbacks, read-only
  mode, and how to tell the user.
- Cascading failure: the queue → thread pool → timeout → retry → more load loop.
- Metastable failure: a system that stays broken after the trigger is gone because
  the recovery path is also overloaded.
- Retry storms, thundering herds, and coordinated omission in benchmarks.
- Idempotency as the prerequisite for safe retries.

**Numbers.** Retry budget 10% of successful requests. Backoff base 100–500 ms, cap
10–30 s, full jitter. Timeout = p99 × 1.5–2, never > remaining budget. Circuit
breaker: 5 failures / 10 s → open for 30 s → half-open. Queue depth > 1–2 s of
service time is a warning.

**Trade-offs.** Timeout length: short = fast failure + more retries; long = fewer
false failures + slower recovery. Retry = higher success + more load. Degrade = stay
up + wrong answers. Circuit breaker = protect the system + fail fast for users.

**Traps.** Retrying non-idempotent writes. Infinite retries with no budget. Timeouts
longer than the caller's. Circuit breaker with no recovery probe. Caching the failure
response. Testing resilience only in staging with no real load.

**Grill.**
1. Walk me through the exact sequence by which one slow dependency takes down your
   whole service.
2. Design a retry policy for a payment API. What must be true before you retry?
3. Your circuit breaker opens. What does the user see, and how do you recover?
4. What is a metastable failure, and how do you get out of one?
5. How do you set a timeout when you only know the average latency?
6. Retries improve success rate from 98% to 99.5% but the system falls over at peak.
   Explain and fix.

**Build.** Build a service with a flaky dependency, then add timeouts, jittered
retries, a circuit breaker, and a bulkhead one at a time. Measure success rate and
p99 after each step under a 3× load spike.

---

### 19 · Observability and incident response

**Outcome.** You can instrument a system so that a 3 a.m. page contains the answer,
and you can run an incident without making it worse.

**Topics.**

- The three pillars and what each is bad at: metrics (cheap aggregates, no detail),
  logs (detail, expensive), traces (causality, sampled).
- Golden signals: latency, traffic, errors, saturation. RED (rate, errors, duration)
  for services, USE (utilisation, saturation, errors) for resources.
- Metrics: counters vs gauges vs histograms, percentiles from histograms (not
  averages), and cardinality as the cost driver.
- Structured logging: correlation IDs, log levels, sampling, and retention tiers.
- Distributed tracing: spans, context propagation, sampling strategies (head vs
  tail), and what a trace tells you that logs cannot.
- SLO-based alerting: burn rate over 1 h and 6 h windows, why symptom alerts beat
  cause alerts, and alert fatigue.
- Dashboards that answer a question, not dashboards that show everything.
- Incident command: roles (IC, comms, ops), severity levels, status page, and the
  first three actions.
- Postmortems: timeline, contributing factors (not "root cause"), action items with
  owners, and blameless framing.
- On-call: paging policy, runbooks, toil budget, and escalation.

**Numbers.** Metric cardinality: every unique label combination is a series — 10k
series is fine, 10M is a bill. Trace sampling 1–10% typical, 100% on errors. Log
retention 7–30 days hot, 1 year cold. Burn rate 14.4× = 2% of 30-day budget in 1 h.
Alert target: < 2 pages per on-call shift.

**Trade-offs.** Sampling (cost) vs completeness (debuggability). High cardinality
(insight) vs cost. More alerts (coverage) vs fatigue (ignored alerts). Detailed logs
(debugging) vs PII risk and cost.

**Traps.** Alerting on CPU instead of user impact. Averages instead of percentiles.
Unbounded label cardinality (user ID as a metric label). Traces without context
propagation across async boundaries. Postmortems that stop at "human error."
Runbooks nobody has executed.

**Grill.**
1. Design the metrics for a service and name the one alert you would page on.
2. Why is a histogram necessary for p99, and what does an average hide?
3. A request is slow. Walk me through how you find the cause using metrics, logs, and
   traces.
4. Your monitoring bill is $200k/month. What do you cut first, and what do you lose?
5. Write the first three actions of an incident where the database is at 100% CPU.
6. What makes a postmortem useless, and how do you fix the culture?

**Build.** Instrument one service with OpenTelemetry: metrics, structured logs, and
traces with propagation. Define an SLO, a burn-rate alert, and a dashboard. Then
inject a fault and diagnose it using only your telemetry.

---

### 20 · Deployment and release engineering

**Outcome.** You can ship a schema change and a code change to a live system without
downtime, and you can roll back a bad release in minutes.

**Topics.**

- Immutable infrastructure and containers: what a container does and does not
  isolate, and why "works on my machine" disappears.
- Orchestration basics as decisions: scheduling, health checks, rolling updates,
  resource requests/limits, and eviction.
- Release strategies: recreate, rolling, blue-green, canary. What each protects
  against and what it costs in capacity and complexity.
- Progressive delivery: canary analysis on real metrics, automatic rollback, and
  feature flags as the decoupling of deploy from release.
- Database migrations: expand-contract (add column → dual write → backfill → switch
  reads → drop), online DDL, and the lock that takes your site down.
- Backward/forward compatibility: rolling deploys mean two versions run at once —
  every message and API must survive that.
- Configuration: environment parity, config as code, secrets, and the "works in
  staging" gap.
- Rollback: code rollback vs data rollback, and why the second one is the hard one.
- Chaos engineering: hypothesis, blast radius, steady state, and running it in prod
  safely.

**Numbers.** Rolling update surge 25%, max unavailable 25%. Canary 1% → 5% → 25% →
100% over 30–60 min with metric gates. Blue-green needs 2× capacity during cutover.
Adding a nullable column is fast; adding a default or an index can lock for minutes
on large tables. Rollback target: < 5 min for code, hours for data.

**Trade-offs.** Canary (safety, slow, complex) vs rolling (simple, riskier). Feature
flags (decouple, flag debt) vs config. Blue-green (instant rollback, double cost) vs
in-place. Fast deploys (velocity) vs stability.

**Traps.** Destructive migration in the same deploy as the code that stops using the
column. Assuming a deploy is atomic across services. Canary with no statistical
gate. Feature flags never cleaned up. Rollback that does not restore data. Testing
only the happy path in staging.

**Grill.**
1. Rename a column in a 500M-row table with zero downtime. Sequence every step.
2. Your canary looks fine at 1% but breaks at 25%. What did the canary miss?
3. Design a rollback for a release that also ran a migration.
4. Two versions of your service run simultaneously during a rolling deploy. What
   breaks in your message format?
5. When is blue-green the wrong choice?
6. How do you test a disaster recovery plan without causing one?

**Build.** Take a service with a live database and perform an expand-contract
migration while a load generator runs. Prove zero failed requests. Then add a canary
stage with an automatic rollback on error rate.

---

### 21 · Capacity, cost, and disaster recovery

**Outcome.** You can size a system, forecast its cost, and survive the loss of a
region — with numbers and a restore you have actually tested.

**Topics.**

- Capacity planning: demand model (users × actions), per-request cost, headroom
  target, and the N+1 rule for redundancy.
- Autoscaling: signals, warm-up time, cooldowns, scale-in safely, and the cold-start
  problem for JVM/ML services.
- Queueing intuition for capacity: utilisation vs latency, Little's Law, and why
  70% is the practical ceiling.
- Load testing: open vs closed models, coordinated omission, realistic think time,
  and testing the failure path.
- Cost model: compute, storage, requests, egress, managed-service premium, and the
  observability bill. Cost per request / per user / per tenant.
- Cost levers: right-sizing, reserved capacity, spot for stateless work, tiering cold
  storage, caching to cut egress, batching to cut request counts.
- Multi-region topologies: active-passive (warm/cold standby), active-active,
  read-local/write-global, and the consistency cost of each.
- RTO/RPO: defining them, and the difference between backup and DR.
- Backup strategy: full + incremental, point-in-time recovery, restore drills, and
  the "backup you never restored is not a backup" rule.
- Failure domains and cell-based architecture: blast radius as a design parameter.
- Data residency and compliance constraints on topology.

**Numbers.** Headroom 30–50% above peak. N+1 = 2× capacity for 2 replicas. RPO
seconds (sync) to minutes (async) to hours (snapshot). RTO: minutes (active-active)
to hours (warm standby) to days (cold). Cross-region replication adds ~100 ms to
writes. Egress often 20–50% of a media company's cloud bill. Spot saves 60–90% but
can vanish in 2 minutes.

**Trade-offs.** Active-active (low RTO, hard consistency) vs active-passive (simple,
RTO in minutes). Over-provision (reliable, expensive) vs autoscale (cheap, slow to
react). Backup frequency (RPO) vs cost and load. Cell architecture (small blast
radius, more operational overhead).

**Traps.** RTO/RPO that nobody has tested. A "warm standby" that has never taken
traffic. Backups in the same region as the primary. Autoscaling that cannot keep up
with a viral spike. Forgetting egress in the cost model. Designing for average load.

**Grill.**
1. Size a system for 100k QPS peak with 100 ms p99. How many instances, and what did
   you assume?
2. Define RTO and RPO for a payments system, then design the topology that meets it.
3. Your cloud bill doubled with flat traffic. Where do you look, in order?
4. Active-active across two regions: what breaks first?
5. A region goes down at 2 a.m. Walk me through failover, minute by minute.
6. When is it cheaper to over-provision than to autoscale?

**Build.** Build a capacity model spreadsheet for one system: demand, per-request
cost, instances, storage growth, and monthly cost. Then run a load test to 2× peak
and compare predicted vs actual. Finally, restore a backup into a clean environment
and time it.

---

## Part 5 · Building blocks (22–26)

### 22 · Unique IDs, counters, and coordination

**Outcome.** You can generate globally unique, roughly ordered IDs at scale, and you
know when you need coordination and when you can avoid it.

**Topics.**

- Requirements: uniqueness, monotonicity, sortability, size, opacity, latency,
  availability.
- UUIDv4 (random, no order, 128-bit), UUIDv7/ULID (time-ordered, index-friendly),
  Snowflake (timestamp + machine + sequence), ticket servers, and range allocation.
- Clock skew and the Snowflake failure: what happens when the clock jumps backwards.
- Database sequences and their coordination cost; `auto_increment` and its shard
  problem.
- Distributed counters: sharded counters, CRDT counters, approximate counting
  (HyperLogLog), and rate-limited increments.
- Coordination services: ZooKeeper/etcd for leader election, config, locks, and
  membership — and why they are not a database.
- Distributed locks done right: lease + fencing token, and the pause-the-process
  failure.
- Idempotency keys: generation, storage, TTL, and deduplication at the edge.
- Monotonicity across restarts and regions.

**Numbers.** Snowflake: 41-bit ms timestamp (~69 years), 10-bit machine, 12-bit
sequence → 4,096 IDs/ms/node. UUIDv4 = 122 random bits. UUIDv7/ULID = 48-bit ms +
random, lexicographically sortable. etcd ~10k writes/s. HyperLogLog ~1.5% error at
12 KB.

**Trade-offs.** Random ID (no coordination, poor index locality) vs time-ordered
(good locality, leaks volume and time). Central ticket server (simple, SPOF) vs
per-node (available, needs clock discipline). Coordination (correct, slow) vs
gossip/lease (fast, weaker).

**Traps.** Using UUIDv4 as a clustered primary key. Snowflake without handling clock
rollback. Distributed lock without fencing. Assuming etcd is for application data.
Counters with a single row at high write rate. IDs that leak business volume.

**Grill.**
1. Design an ID generator for 100k IDs/s across 10 nodes with sortable IDs.
2. What happens to Snowflake when NTP steps the clock backwards, and how do you fix
   it?
3. Why is UUIDv4 bad as a primary key in a B-tree, and what are your options?
4. Design a distributed lock that survives a paused process.
5. You need an exact count of 1B events per day. Design it, and state the cost.
6. When is a coordination service the wrong tool?

**Build.** Implement Snowflake with clock-rollback protection and a UUIDv7 generator.
Benchmark insert throughput into Postgres with each as the primary key.

---

### 23 · Fan-out and feed systems

**Outcome.** You can design a feed that is fast for readers, affordable for writers,
and correct for the celebrity case.

**Topics.**

- The core tension: fan-out on write (precompute, fast read, expensive write) vs
  fan-out on read (cheap write, expensive read) vs hybrid.
- Timeline storage: per-user inbox lists, materialised feeds, and the merge-on-read
  alternative.
- The celebrity problem: one user with 100M followers breaks write fan-out. Hybrid
  threshold, pull for the tail, and ranking at read time.
- Ranking: chronological vs engagement-ranked, feature freshness, and the
  precompute-vs-realtime split.
- Pagination stability in a live feed: cursor design and the "everything shifts"
  problem.
- Notifications as a feed: fan-out, dedup, batching, quiet hours, and delivery
  channels.
- Read amplification: how many backend calls per feed page, and how to cap it.
- Caching timelines, invalidation on new post, and the cold-start experience.
- Feed backfill and the "new user with no follows" case.

**Numbers.** Fan-out on write: 1 post × 1,000 followers = 1,000 writes. Celebrity
100M followers = 100M writes per post — impossible. Feed page = 20 items × merge
from ~10 sources. Read QPS is typically 10–100× write QPS. Cache hit target 90%+.

**Trade-offs.** Write fan-out (read latency, write cost) vs read fan-out (write
cheap, read expensive, fresher). Precomputed ranking (fast, stale) vs on-read
ranking (fresh, expensive). Push notifications (engagement) vs battery and spam.

**Traps.** Fan-out on write for everyone including celebrities. Unstable offset
pagination. Recomputing the whole feed on every read. Ignoring the new-user case.
No dedup in notifications.

**Grill.**
1. Design a news feed for 10M users with a 100M-follower celebrity. Where does the
   hybrid split go?
2. Why is offset pagination broken on a live feed, and what replaces it?
3. Fan-out on write costs 1,000 writes per post. When is that acceptable?
4. Design notification delivery with dedup, batching, and per-channel preferences.
5. A user opens the app after 6 months. What does the feed show, and how do you
   compute it cheaply?
6. Read QPS is 50× write QPS. Which side of the fan-out do you optimise, and why?

**Build.** Implement a hybrid feed: push to an inbox list for normal users, pull +
merge for high-follower accounts. Load-test read latency for both paths.

---

### 24 · Geospatial and proximity

**Outcome.** You can answer "what is near me" at scale, and you can handle
high-frequency location updates without melting your database.

**Topics.**

- The problem: 2D range and nearest-neighbour queries on a 1D index.
- Geohashing: prefix cells, precision levels, and the boundary problem.
- Quadtrees, R-trees, S2 cells, H3 hexagons: shape, cell size, and neighbour
  queries.
- Nearest-neighbour search: expand ring by ring, cap results, and the cost of
  distance computation.
- Location ingestion: high write rate (every few seconds per driver), batching,
  in-memory grids, and expiry.
- Matching (ride-hailing): candidate generation from a grid, filtering, scoring, and
  the dispatch race.
- Geofencing and containment: point-in-polygon at scale, precomputed cell sets.
- Routing and ETA: graph preprocessing (contraction hierarchies), traffic updates,
  and the difference between fast and optimal.
- Consistency: location is eventually consistent by nature — state the staleness
  budget.

**Numbers.** H3 resolution 7 ≈ 5 km² cells, resolution 9 ≈ 0.1 km². S2 levels 0–30.
Driver ping every 4 s × 1M drivers = 250k writes/s. Grid cell lookup O(1) in memory.
Geohash precision 5 ≈ 4.9 km × 4.9 km.

**Trade-offs.** Geohash (simple, boundary artefacts) vs S2/H3 (uniform, more complex).
In-memory grid (fast, lossy) vs database index (durable, slower). Precomputed
polygon cells (fast containment, storage) vs on-the-fly geometry (flexible, CPU).

**Traps.** Querying only the centre cell and missing neighbours. Storing raw lat/lng
with no spatial index. Recomputing distance for every candidate. Assuming location is
accurate. Forgetting that the earth is not flat (naive bounding boxes near poles).

**Grill.**
1. Design "find the 20 nearest drivers" for 1M drivers pinging every 4 s.
2. Why does a geohash prefix query miss neighbours at cell boundaries?
3. How do you do point-in-polygon geofencing for 10M events/day?
4. Design the matching algorithm for ride-hailing, including the double-assignment
   race.
5. Location writes are 250k/s. Where does that data live, and for how long?
6. What is your staleness budget for a driver's location, and what does it break?

**Build.** Index 1M random points with H3 and implement k-nearest-neighbour by ring
expansion. Compare query latency and correctness against a PostGIS `ST_DWithin`
query.

---

### 25 · Analytics and data pipelines

**Outcome.** You can design a pipeline from OLTP events to a warehouse that is
correct, fresh enough, and affordable.

**Topics.**

- OLTP vs OLAP: row vs columnar, point lookups vs scans, and why you do not run
  analytics on the primary.
- Warehouse modelling: star schema, facts and dimensions, slowly changing
  dimensions, and when to denormalise into a wide table.
- Columnar storage: compression, encoding, vectorised execution, and zone maps.
- Partitioning and clustering: pruning, and the cost of too many small files.
- Lake vs warehouse vs lakehouse: object storage + open table formats (Iceberg,
  Delta), and the metadata problem.
- Ingestion: batch (nightly), micro-batch, streaming; CDC from the OLTP database.
- Batch processing: Spark-style shuffle, skew, and why joins are the expensive part.
- Stream processing: event time, watermarks, windows, late arrivals, exactly-once
  sinks.
- Data quality: schema contracts, freshness checks, row-count anomalies, and
  backfills.
- The metrics layer: one definition of "active user," and why every team has a
  different number.
- Cost: storage is cheap, scans and shuffles are not; partitioning is the main lever.

**Numbers.** Columnar compression 5–10× vs row. A full-table scan of 1 TB at 1 GB/s
= ~17 min. Small-file problem: <128 MB files hurt; compaction needed. Streaming
latency seconds vs batch hours. Backfill of a year of events can take days.

**Trade-offs.** Freshness (streaming cost) vs simplicity (batch). Normalised
(consistent, join cost) vs wide table (fast queries, rebuild cost). Lakehouse
(open, cheap, complex) vs warehouse (managed, expensive, simple). One big pipeline
(simple) vs domain-owned pipelines (scalable, inconsistent definitions).

**Traps.** Analytics queries on the primary database. No partitioning → full scans.
Schema changes with no contract. "Exactly once" in the stream but non-idempotent
sink. Definitions drift between dashboards. Backfills that double-count.

**Grill.**
1. Design the pipeline from app events to a daily active users dashboard.
2. Why is a columnar store 10× faster for an aggregation, and when is it worse?
3. You need near-real-time metrics (1-minute freshness) for 1B events/day. Sketch it.
4. How do you backfill 2 years of data without breaking the dashboard?
5. Two teams report different DAU. How do you fix that organisationally and
   technically?
6. When is streaming the wrong choice for analytics?

**Build.** Build an ELT pipeline: Postgres → CDC → object storage (Parquet) → DuckDB
or Spark → a partitioned table. Add a data-quality check and a backfill job.

---

### 26 · AI and LLM systems in system design

**Outcome.** You can design the serving, retrieval, caching, and cost-control layers
around a model, and you can reason about tokens the way you reason about QPS.

**Topics.**

- Inference serving: request batching (static vs continuous), KV cache, prefill vs
  decode, GPU memory as the binding constraint, and why throughput and latency
  trade off.
- Token economics: input vs output tokens, context window cost, per-request cost,
  and the cost of a cache hit.
- Streaming: token streaming over SSE/WebSockets, backpressure, and partial-failure
  semantics.
- Retrieval-augmented generation as a system: ingest → chunk → embed → index →
  retrieve → rerank → generate → cite. Each stage has its own failure mode.
- Vector databases: ANN index (HNSW/IVF/PQ), recall vs latency vs memory, metadata
  filtering, and hybrid search.
- Caching: exact-match cache, semantic cache (and its false-positive risk), prompt
  caching, and KV-cache reuse.
- Guardrails: input validation, output filtering, PII redaction, prompt-injection
  defence, and tool sandboxing.
- Multi-tenancy and quotas: per-tenant token budgets, fair queueing, priority tiers,
  and abuse detection.
- Reliability: model fallback, timeout + retry with idempotency, degraded mode
  (smaller model, cached answer, "I don't know").
- Evaluation in production: golden sets, online metrics, drift, and gating deploys
  on eval scores.
- Agent loops: tool calls, budgets (steps, tokens, wall clock), and why an unbounded
  agent is an outage.

**Numbers.** Token ≈ 0.75 words (English). A 4k-token request at $X/M tokens — do
the arithmetic per request. Continuous batching can 5–20× throughput vs static.
HNSW recall 95%+ at 1–10 ms for millions of vectors. Semantic cache false-positive
rate must be measured, not assumed. Agent step budget: 5–15 steps typical.

**Trade-offs.** Bigger model (quality) vs latency and cost. Longer context (recall)
vs cost and lost-in-the-middle. Semantic cache (cheap, wrong answers) vs exact cache
(safe, low hit rate). Retrieval depth (recall) vs latency. Guardrail strictness
(safety) vs refusal rate.

**Traps.** Treating an LLM call as free and fast. Unbounded context growth in an
agent loop. Semantic cache without a similarity threshold calibrated on real data.
RAG with no citation or refusal path. No per-tenant quota → one tenant drains the
budget. Prompt injection reaching a tool with write access.

**Grill.**
1. Design the serving layer for a chat product at 10k concurrent users. What is the
   binding resource?
2. Your p99 latency is 8 s. Break it into stages and tell me where to cut.
3. Design a semantic cache. How do you prevent wrong answers, and how do you measure
   it?
4. A prompt injection tells your agent to email the user's data to an attacker.
   Enumerate the defences.
5. Per-tenant token budgets: how do you enforce them without a global lock?
6. How do you gate a model upgrade on evals instead of vibes?

**Build.** Build a RAG service with ingest, hybrid retrieval, reranking, citations,
and a refusal path. Add a semantic cache and a per-tenant token budget. Measure
cost/request and p99 with and without each layer.

---

## Part 6 · Case studies (27–34)

Each case study is a full design. Do not read the solution first. Design it in 45
minutes, then diff against the chapter's checklist, then get grilled.

### 27 · URL shortener and paste service

**Outcome.** A deceptively simple design that tests ID generation, KV storage,
redirects, caching, and analytics — the "hello world" of system design, done
properly.

**Topics.** ID generation (counter vs hash vs Snowflake), collision handling,
custom aliases, redirect status (301 vs 302 and what it does to your analytics),
read/write ratio (~100:1), cache for hot links, expiry and cleanup, abuse and
blocklists, click analytics as an async pipeline, and multi-region read latency.

**Numbers.** 100M new links/day = ~1.2k writes/s, ~120k reads/s at 100:1. 500 B per
record → 50 GB/day raw. 7-char base62 = 3.5T combinations.

**Grill.** 301 vs 302 for a link shortener with analytics? How do you handle a
custom alias race? What is your hot-link cache design? How do you expire 10B links?

**Build.** Implement it: ID generator, KV store, redirect with cache, async click
counter. Load-test at 100k reads/s with a cache.

---

### 28 · Rate limiter and API gateway as a service

**Outcome.** A design that tests distributed state, fairness, and the difference
between a library and a service.

**Topics.** Per-key limits at 1M keys, Redis vs local token buckets, atomicity with
Lua, clock skew, hierarchical limits (global → tenant → user → endpoint), quota
billing, config distribution, failure mode when Redis is down (fail-open vs
fail-closed), and the gateway's own scaling.

**Numbers.** 1M keys × 100 B = 100 MB in Redis (fits one node). 100k checks/s needs
~4–8 Redis nodes or local buckets + sync. Fail-open risk vs fail-closed outage.

**Grill.** What happens when the rate limiter's Redis dies? How do you enforce a
global limit without a global lock? How do you bill for quota accurately?

**Build.** Extend ch15's limiter into a service with hierarchical quotas and a
fail-open/closed switch. Chaos-test the Redis failure.

---

### 29 · News feed: Twitter / Instagram scale

**Outcome.** The canonical fan-out problem, with ranking, pagination, and the
celebrity edge case.

**Topics.** Hybrid fan-out, timeline storage, ranking pipeline, cursor pagination,
media (CDN + separate storage), cache strategy, read amplification, and the
"trending" path as a separate aggregation.

**Numbers.** 500M DAU × 10 feed loads = 5B reads/day ≈ 58k QPS avg, 150k peak.
Fan-out to 200 average followers = 1B timeline writes/day. Celebrity 100M followers.

**Grill.** Where is the hybrid threshold and why? How do you rank without
recomputing? What breaks when a user follows 5,000 people?

**Build.** Extend ch23's feed with ranking and media, then simulate a celebrity post.

---

### 30 · Chat and presence: WhatsApp / Slack

**Outcome.** A design that tests long-lived connections, delivery guarantees,
ordering, multi-device sync, and presence at scale.

**Topics.** WebSocket gateway and connection registry, message routing, per-
conversation ordering, delivery/read receipts, offline queue and push, multi-device
fan-out and sync cursors, presence (heartbeats, TTL, fan-out cost), E2EE key
distribution, media upload/download, and history storage/sharding.

**Numbers.** 50M concurrent connections / 100k per gateway = 500 gateways.
Presence heartbeat 30 s. Message 200 B. Per-conversation ordering only. Delivery
receipt fan-out = group size.

**Grill.** How do you route a message to a user on 3 devices? What breaks if the
gateway holding the connection dies? How do you order messages in a 500-person group?

**Build.** Implement a WebSocket gateway with a connection registry in Redis,
per-conversation sequence numbers, and offline delivery. Kill a gateway and verify
reconnect + no message loss.

---

### 31 · Video platform: YouTube / Netflix

**Outcome.** A design that tests a heavy async pipeline, CDN economics, and adaptive
streaming.

**Topics.** Upload → chunked/resumable → object storage → transcoding DAG (per
resolution/codec) → packaging (HLS/DASH) → CDN. Adaptive bitrate, manifest
generation, DRM, thumbnails, recommendations as a separate system, view counting
(approximate, sharded), and storage tiering.

**Numbers.** 500 h uploaded/min. 1 h 1080p ≈ 5 GB source, ×6 renditions ≈ 30 GB.
Transcode cost dominates. CDN hit ratio 95%+. Egress is the largest cost line.
View count: approximate is fine, exact is a distributed counter problem.

**Grill.** How do you transcode 500 h/min without a queue backlog? How do you count
views without a global counter? Where does the CDN end and your origin begin?

**Build.** Build a mini pipeline: upload → ffmpeg transcode to 3 renditions → HLS
manifest → serve via a local CDN cache. Measure end-to-end time and cache hit rate.

---

### 32 · Ride-hailing and real-time geo: Uber

**Outcome.** A design that tests high-write location ingestion, matching, and
consistency under a race.

**Topics.** Location ingestion grid, matching (candidate → score → dispatch),
dispatch race and idempotency, surge pricing as a per-cell aggregate, trip state
machine, payments integration, ETA/routing, and the supply/demand forecast.

**Numbers.** 1M drivers × ping/4 s = 250k writes/s. Grid cell ~1 km². Match must
complete in < 10 s. Trip state machine 6–8 states.

**Grill.** Two riders match the same driver. What happens? How do you compute surge
per cell in real time? Where does trip state live, and how do you recover it?

**Build.** Build a simplified matcher: in-memory grid, candidate scoring, atomic
driver claim with a lease. Race two requests and prove only one wins.

---

### 33 · Payments and booking: Stripe / Ticketmaster

**Outcome.** A design that tests idempotency, exactly-once money movement, ledgers,
and concurrency on a scarce resource.

**Topics.** Idempotency keys and request dedup, double-entry ledger, state machines
for payment intent, webhooks with retries, reconciliation, currency and rounding,
PCI scope reduction (tokenisation), and for booking: seat locking (pessimistic vs
optimistic), hold expiry, oversell prevention, queueing for high-demand drops, and
fairness.

**Numbers.** Ledger is append-only; balance = sum of entries. Payment states:
created → authorized → captured → settled → refunded. Seat hold TTL 5–10 min.
Double-charge risk = the whole game. Booking contention: 100k users for 10k seats.

**Grill.** How do you guarantee a payment is charged exactly once across retries?
Design the seat-locking strategy and its failure modes. How do you reconcile when a
webhook is lost?

**Build.** Implement a double-entry ledger with idempotent payment intents, then a
seat-hold system with TTL and oversell protection. Hammer it with concurrent
requests.

---

### 34 · Search and typeahead at scale: Google / Amazon

**Outcome.** A design that tests the full crawl → index → serve pipeline and the
latency budget of a 50 ms typeahead.

**Topics.** Crawler (politeness, dedup, frontier, freshness), parser, indexer
(inverted index, sharding, replication), query serving (candidate → rank → rerank),
typeahead (trie/FST, popularity, personalisation), spell correction, and the
evaluation loop.

**Numbers.** 1B pages, re-crawl cycle days to weeks, index size ~20–30% of raw text.
Typeahead < 50 ms p99, 10 suggestions. Query QPS 100k+. Shard by document, replicate
for throughput.

**Grill.** How do you keep the index fresh without recrawling everything? Design
typeahead with personalisation under 50 ms. How do you shard an index and still rank
globally?

**Build.** Build a mini crawler + inverted index + BM25 search + typeahead over
10k pages. Measure index size, query latency, and relevance.

---

## Part 7 · Mastery (35–36)

### 35 · Architecture at organisation scale

**Outcome.** You can draw service boundaries that survive team growth, migrate a
monolith without a rewrite, and design multi-tenant isolation deliberately.

**Topics.**

- Monolith vs modular monolith vs microservices: the actual trade (deploy
  independence vs distributed complexity).
- Service boundaries: bounded contexts, data ownership, and Conway's Law — the
  architecture mirrors the org chart whether you plan it or not.
- The distributed monolith anti-pattern: services that must deploy together.
- Sync vs async between services: coupling, latency, and failure propagation.
- Shared databases as the boundary violation; the "database per service" migration.
- Platform teams and internal developer platforms: what to centralise and what to
  leave.
- Cell-based architecture and shuffle sharding: bounding blast radius by design.
- Multi-tenant SaaS isolation models and their cost curves.
- Migration: strangler fig, dual-write, shadow traffic, and the cutover plan.
- Architecture decision records: recording the decision *and* the rejected options.

**Numbers.** Team size 5–8 per service is the usual ownership unit. Cross-service
call adds ~1–5 ms + failure probability. A 20-service call graph at 99.9% each ≈ 98%
end-to-end. Strangler migration of a 500k-line monolith: 12–24 months.

**Trade-offs.** Autonomy (microservices) vs simplicity (monolith). Central platform
(consistency) vs team ownership (velocity). Sync (simple, coupled) vs async
(decoupled, eventual). Isolation (cost) vs shared infrastructure (efficiency).

**Traps.** Splitting by layer instead of domain. Services sharing a database.
Distributed transactions as the integration pattern. Microservices before product-
market fit. A platform team that becomes a ticket queue. Migration with no rollback.

**Grill.**
1. You have a 500k-line monolith and 40 engineers. Split it or not? Defend with
   numbers.
2. How do you find the right service boundary in an unfamiliar domain?
3. Two services share a table. What breaks, and how do you untangle it?
4. Design a multi-tenant isolation model for 10,000 B2B customers with one enterprise
   client demanding dedicated infrastructure.
5. What is a distributed monolith, and how do you detect one before it hurts?
6. When is a cell-based architecture worth the operational cost?

**Build.** Take a real monolith (or a large open-source app) and write a strangler-fig
migration plan for one bounded context: boundary, data ownership, dual-write, shadow
read, cutover, rollback.

---

### 36 · The professional's judgment

**Outcome.** You can write the design doc, run the review, estimate under
uncertainty, and — the hardest skill — decide what not to build.

**Topics.**

- The design doc: problem, constraints, options considered, decision, risks, rollout,
  and the "what would change my mind" section.
- Options analysis: at least two real alternatives, scored on the constraints that
  matter, with the rejected option's merit stated honestly.
- Running a design review: who speaks, what gets decided, how to disagree and commit.
- Estimation under uncertainty: ranges not points, explicit assumptions, and
  sensitivity analysis (which assumption, if wrong, changes the design).
- Reading a design for failure: SPOFs, unbounded queues, shared dependencies,
  implicit coupling, and the recovery path.
- Cost and operability as first-class review criteria.
- Knowing what not to build: the feature nobody needs, the service that should be a
  library, the cache that should be a query fix, the queue that should be a cron job.
- Interview calibration: the senior/staff bar, what "depth" means, and how to
  recover from a wrong turn.
- Staying current without chasing hype: read incident reports and papers, not
  release notes.
- The career layer: writing, reviewing, mentoring, and building a reputation for
  judgment.

**Numbers.** A design doc is 1–5 pages; a review is 45–60 min. An estimate should
carry a ±50% band unless it is measured. Decision latency: most architecture choices
are reversible in < 1 month — treat them as such.

**Trade-offs.** Speed of decision vs quality of decision. Consensus vs ownership.
Documentation vs shipping. Building vs buying. Reversibility as the main filter.

**Traps.** The doc that argues for a decision already made. The review that is a
presentation. The estimate with no range. The design with no rollback. The service
that exists because a team wanted one. Optimising the wrong constraint.

**Grill.**
1. Write the outline of a design doc for a decision you are facing right now.
2. Give me a decision you made that you would reverse, and what you missed.
3. A staff engineer says your design is over-engineered. How do you respond?
4. Which assumption in your last design, if wrong, would have changed everything?
5. How do you decide to build vs buy, with a number?
6. What is the last thing you chose *not* to build, and why was that right?

**Build.** Write a full design doc for one real system: problem, constraints, three
options with a scoring table, decision, risks, rollout, and a "what would change my
mind" section. Get it reviewed by someone who will disagree with you.

---

## How to use this document

1. Pick the next chapter you have not defended. Parts are ordered; within a part,
   order matters less.
2. Read the entry, then design from memory, then read the resources.
3. Say `grill me on chNN`. Take the score, write the log, move on when clean.
4. Every 8 chapters, do a case study cold — no notes, 45 minutes, then grill.

The chapters are the map. The grills are the territory. The logs are the proof.

