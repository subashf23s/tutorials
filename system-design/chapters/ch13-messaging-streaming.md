# Ch 13 · Messaging and streaming

> Part 2 · Distributed data · ~90 min · Prereq: ch11, ch12

## Why this matters

A queue is how you decouple a producer from a consumer — and how you turn a
synchronous failure into an asynchronous backlog. A log is how you replay history and
build derived systems. Choosing the wrong one, or assuming a delivery guarantee you do
not have, produces the two classic incidents: silent data loss and a consumer that
processes everything twice.

## The model

### Queue vs log

| | Queue | Log |
|---|---|---|
| Semantics | Work distribution; each message to one consumer | Append-only stream; each consumer has a position |
| Replay | No (usually) | Yes |
| Ordering | Per-queue | Per-partition |
| Retention | Until consumed | Time/size based |
| Use | Task processing, retries | Event sourcing, CDC, fan-out to many consumers |

### Delivery semantics

| Guarantee | What it means | What you must do |
|---|---|---|
| At-most-once | May lose | Nothing (and accept loss) |
| At-least-once | May duplicate | Idempotent consumer |
| Exactly-once | No loss, no duplicates | Idempotent consumer + transactional dedup |

**"Exactly-once" is effectively-once.** The broker can guarantee a single *write* to
its log; the side effect in your database is a separate system. You get exactly-once
*effect* by making the consumer idempotent and committing the dedup record with the
side effect.

### Kafka's model

- **Topic** → **partitions** (the unit of parallelism and ordering).
- **Offset** = position in a partition; consumers commit offsets.
- **Consumer group** = partitions distributed among consumers; a rebalance reassigns.
- **Retention** = time or size; **compaction** keeps the latest value per key.
- `acks=all` + `min.insync.replicas=2` for durability; `acks=1` for throughput.
- **Ordering is per-partition only.** Global ordering requires one partition (and
  therefore no parallelism).

### Choosing a partition key

The key decides ordering and distribution. Pick the entity whose ordering matters:

- `user_id` → per-user ordering, good distribution.
- `order_id` → per-order ordering.
- `null` → round-robin, no ordering.

A hot key (one user with 10× traffic) creates a hot partition. Mitigate with a
composite key or accept the skew.

### Consumer design

- **Idempotency key** per message (or a natural key + version).
- **Dedup store** with a TTL window longer than the max retry horizon.
- **Poison message** → retry topic with backoff, then DLQ; never block the partition.
- **Consumer lag** is the primary health signal — messages or seconds behind.
- **Rebalance** pauses consumption; cooperative rebalancing reduces the pause.

### Backpressure

- Bounded queues: when full, block the producer or reject.
- Unbounded queues hide overload until OOM — the worst failure mode.
- Lag growing linearly = consumers cannot keep up; scale consumers (up to partition
  count) or reduce work per message.

### Event-driven architecture

- **Event** (a fact: `OrderPlaced`) vs **command** (a request: `PlaceOrder`).
- **Schema registry** for compatibility; version events, never mutate in place.
- **CQRS**: separate write model from read models, rebuilt from events.
- **Event sourcing**: the log is the source of truth; state is a fold. Powerful audit,
  expensive operations (rebuilds, schema migration, deletion).

### CDC

Capture changes from the database log (Debezium) and publish them. Keeps derived
stores in sync without dual writes. Watch for: schema changes, ordering per key,
initial snapshot + streaming handoff, and deletes (tombstones).

### Stream processing

- **Windows**: tumbling (fixed), sliding (overlapping), session (gap-based).
- **Event time** vs **processing time**; **watermarks** bound lateness.
- **Late data**: allowed lateness, side output, or drop.
- **Exactly-once sinks**: transactional writes or idempotent upserts.

## Numbers to hold

- Kafka broker: 100s MB/s; ~1M small messages/s per cluster.
- Partition count caps consumer parallelism.
- Default retention 7 days (tune for replay needs).
- Rebalance pause: seconds (cooperative: less).
- `acks=all` costs one extra RTT to the ISR.
- Consumer lag in messages and seconds — alert on both.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Queue vs log | Simple work distribution | Replay, ordering, more ops |
| At-least-once vs exactly-once | Simple, idempotent consumer | Complex, still needs idempotency |
| More partitions | Parallelism | Overhead, longer rebalances |
| Sync vs async consumers | Backpressure, coupling | Decoupling, lag |

## Traps

- Assuming global ordering.
- Exactly-once without idempotent side effects.
- Unbounded queues hiding overload.
- Poison message blocking a partition.
- Publishing before commit (use the outbox).
- Schema change breaking old consumers.
- Treating lag as a monitoring nicety.

## Build

Run Kafka. Produce 1M events, consume with a group, kill a consumer mid-batch, and
prove no data loss with an idempotent consumer. Then add a DLQ and a retry topic, and
poison one message to watch the recovery.

---

## Grill bank

### Round 1 · Recall

**1. At-least-once vs exactly-once — what must the consumer implement?**

<details><summary>Answer</summary>

At-least-once: idempotency (dedup by message ID or natural key), because duplicates
will arrive. Exactly-once: also idempotency plus a transactional dedup record committed
with the side effect. In both cases the consumer is where correctness lives; the broker
cannot make your database write once.
</details>

**2. How do you guarantee ordering for one user's events across 12 partitions?**

<details><summary>Answer</summary>

You cannot across partitions — ordering is per-partition. Partition by `user_id` so all
of that user's events land in the same partition, and accept that different users are
unordered relative to each other. If you need global ordering, you need one partition
and lose parallelism.
</details>

**3. What is consumer lag, and why is it the primary health signal?**

<details><summary>Answer</summary>

The difference between the latest produced offset and the consumer's committed offset,
in messages or seconds. It directly measures whether consumers keep up. Rising lag means
the pipeline is falling behind — the earliest warning of overload, before errors or
timeouts appear.
</details>

**4. Why is an unbounded queue dangerous?**

<details><summary>Answer</summary>

It absorbs overload invisibly: latency grows without bound, memory fills, and the
failure arrives as an OOM or a multi-hour backlog rather than an immediate, actionable
error. Bounded queues with backpressure fail fast and keep the system observable.
</details>

**5. What is the outbox pattern and why does it beat publishing directly?**

<details><summary>Answer</summary>

Write the event to an outbox table in the same DB transaction as the business change; a
separate publisher reads and publishes it. Direct publishing can succeed while the DB
rolls back (event for data that does not exist) or fail while the DB commits (missing
event). The outbox ties publication to commit.
</details>

### Round 2 · Apply

**6. A poison message blocks a partition. Walk me through recovery.**

<details><summary>Answer</summary>

Detect: repeated failure on the same offset, consumer lag stuck. Act: route the message
to a retry topic with backoff, and after N attempts to a DLQ, then commit the offset so
the partition advances. The DLQ is monitored and drained manually or by a repair job.
Never leave the partition blocked — one bad message must not stop all traffic.
</details>

**7. Design an outbox → Kafka pipeline that never double-charges a customer.**

<details><summary>Answer</summary>

Business txn writes `payment` and `outbox(event_id=payment_id, type=charged)` in one
commit. Publisher reads outbox, publishes with `payment_id` as the key (ordering per
customer/payment), marks sent. Consumer upserts into a ledger keyed by `payment_id` with
a unique constraint; a duplicate is a no-op. Charge happens only after the ledger
insert succeeds. Retries are safe at every hop.
</details>

**8. Consumer lag grows 10× overnight. Causes, in order of likelihood?**

<details><summary>Answer</summary>

(1) Traffic or event volume increased. (2) Consumers slowed — downstream dependency
slow, GC, or a bad deploy. (3) A consumer died and the group is under-provisioned.
(4) Rebalance loop. (5) Poison message with long retries. Check lag by partition first:
uniform = volume, one partition = hot key or poison message.
</details>

**9. When is a queue the wrong choice?**

<details><summary>Answer</summary>

When you need replay, multiple independent consumers at different speeds, or ordered
history — that is a log. When the work is synchronous and the caller needs the result,
a queue adds latency and complexity for nothing. When you need strong ordering across
all messages, a single queue serialises you.
</details>

**10. Design exactly-once processing into a warehouse from Kafka.**

<details><summary>Answer</summary>

Use a transactional sink: each batch is written with a transaction ID derived from
(partition, offset range), and the sink commits atomically with the offset. On replay,
the same transaction ID is idempotent. Alternatively, upsert on a deterministic key.
The point: the sink, not the broker, provides the guarantee.
</details>

### Round 3 · Break

**11. A consumer processes a message, then crashes before committing the offset. What happens?**

<details><summary>Answer</summary>

The message is redelivered to another consumer and processed again — a duplicate side
effect unless the consumer is idempotent. If the side effect is "send email," the user
gets two. The fix is a dedup record committed with the effect, or a natural idempotency
key.
</details>

**12. Your producer publishes before the DB commit, and the commit fails. What is the state?**

<details><summary>Answer</summary>

Downstream systems have an event for data that does not exist — a phantom order, a
payment that was never recorded. Consumers act on it, and reconciliation is manual. This
is exactly the failure the outbox prevents: publication must be tied to commit.
</details>

**13. You add partitions to a Kafka topic. What breaks?**

<details><summary>Answer</summary>

Key-to-partition mapping changes for keys hashed to the new partitions, so per-key
ordering is preserved for old keys but the distribution shifts — and any consumer
holding state per partition must rebalance. Also, ordering across the resize is not
guaranteed for keys that move. Plan partition counts up front, or accept a reorder
window.
</details>

### Round 4 · Defend

**14. "Why not just use a database table as a queue?"**

<details><summary>Answer</summary>

You can, and for low volume it is the right call — one less system, transactional with
your data. It stops working at high throughput because of lock contention, polling cost,
and no fan-out or replay. The decision point is volume and consumer count, not
ideology.
</details>

**15. "Exactly-once is a solved problem — Kafka has it."**

<details><summary>Answer</summary>

Kafka gives exactly-once *within its own transactional scope* — produce and consume
atomically in Kafka. The moment your side effect is an external system (a database, an
email, a payment), you are back to at-least-once plus idempotency. The phrase to
remember: exactly-once delivery is a broker property; exactly-once effect is an
application property.
</details>
