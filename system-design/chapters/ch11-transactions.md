# Ch 11 · Transactions and isolation

> Part 2 · Distributed data · ~90 min · Prereq: ch09

## Why this matters

Transactions are the difference between "usually correct" and "correct." Most data
bugs in production are not crashes — they are interleavings that the developer
imagined could not happen. Knowing which isolation level prevents which anomaly is
the difference between a bug you ship and a bug you design out.

And once you have more than one service, the transaction you want does not exist.
You need to know what to do instead.

## The model

### ACID, honestly

| Letter | What it actually means | Whose job |
|---|---|---|
| Atomicity | All or nothing on abort | Engine |
| Consistency | Constraints hold | **Your schema and code** |
| Isolation | Concurrent txns appear serial | Engine, at a chosen level |
| Durability | Committed survives crash | Engine + fsync |

"C" is the odd one out: it is not a database guarantee, it is your invariants. Most
ACID confusion comes from treating it as automatic.

### The anomalies

| Anomaly | What happens |
|---|---|
| Dirty read | Read uncommitted data |
| Non-repeatable read | Same row changes between two reads |
| Phantom | A query's result set changes between two executions |
| Lost update | Two writers read-modify-write, one overwrites |
| Write skew | Two txns read overlapping data and write disjoint rows, violating an invariant |
| Read skew | A txn sees an inconsistent snapshot across rows |

### Isolation levels

| Level | Prevents | Still allows |
|---|---|---|
| Read uncommitted | — | Everything |
| Read committed | Dirty reads | Non-repeatable, phantom, lost update, write skew |
| Repeatable read / snapshot | Non-repeatable, read skew | Phantom (varies), **write skew**, lost update (varies) |
| Serializable | All of the above | Nothing (at a cost) |

**The trap:** "repeatable read" sounds strong. In many engines it is snapshot
isolation, which still permits write skew and lost updates.

### Write skew: the canonical example

Two doctors are on call. Rule: at least one must remain on call.

```
T1: SELECT count(*) FROM on_call WHERE shift='night';  -- 2
T2: SELECT count(*) FROM on_call WHERE shift='night';  -- 2
T1: UPDATE on_call SET on_call=false WHERE doctor='A';
T2: UPDATE on_call SET on_call=false WHERE doctor='B';
```

Both see 2, both decide it is safe to leave, and now zero are on call. Neither row
was written by both transactions, so row locks do not help. Only serialisable
isolation (or an explicit lock on the set) prevents it.

### MVCC

Each transaction sees a snapshot of versions. Reads do not block writes and vice
versa — great for concurrency, but:

- Old versions accumulate → bloat.
- Long-running transactions hold old snapshots → vacuum cannot reclaim → table grows.
- "Snapshot too old" errors under heavy write load.

### Locking

- `SELECT ... FOR UPDATE` — pessimistic row lock.
- Gap locks (MySQL) — lock ranges to prevent phantoms.
- Deadlocks: two txns acquire locks in opposite order. Engines detect and abort one;
  your code must retry.
- **Lock ordering** is the design fix: always acquire in a canonical order.

### Distributed transactions

**2PC (two-phase commit):**

```
1. Prepare  → all participants lock and vote
2. Commit   → coordinator tells everyone to commit
```

Correct but blocking: if the coordinator dies after prepare, participants hold locks
indefinitely. It also doubles latency and adds a coordinator SPOF.

**3PC** adds a phase and does not fix the partition case.

**Saga:** a sequence of local transactions with compensating actions.

```
T1 → T2 → T3
       ↘ C2, C1 on failure
```

Compensation is not rollback — it is a new business action. "Refund" is not "un-charge."

**Outbox:** write the business change and an event row in the same local transaction;
a separate process publishes the event. This is how you get "publish exactly when the
DB commits" without 2PC.

**Idempotency** is the practical substitute for distributed atomicity: make every
step retryable and deduplicated, then "at least once" is enough.

## Numbers to hold

- Local transaction ~1–10 ms.
- 2PC adds 2× RTT plus coordinator durability.
- Deadlock retry: 3–5 attempts with jitter.
- Outbox poll interval 100 ms–1 s.
- Saga compensation window: seconds to minutes — state it.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Isolation vs throughput | Serializable | Read committed + explicit locks |
| 2PC vs saga | Atomic, blocking | Available, compensating |
| Pessimistic vs optimistic | Simple, contention | Fast, retries |
| Local txn + async vs distributed | Simple, eventual | Atomic, complex |

## Traps

- Assuming repeatable read prevents lost updates.
- Long transactions → bloat and vacuum lag.
- 2PC with no coordinator HA.
- Sagas without idempotent compensations.
- Publishing events before commit.
- Retrying a non-idempotent compensation.

## Build

Reproduce write skew in Postgres at repeatable read. Fix it with `SERIALIZABLE` and
with `SELECT FOR UPDATE`. Then implement an outbox table and a poller that publishes
events idempotently, and kill the poller mid-batch to prove no duplicates.

---

## Grill bank

### Round 1 · Recall

**1. Give a write-skew scenario and the isolation level that stops it.**

<details><summary>Answer</summary>

The doctor-on-call example: two transactions each read the set, each concludes it is
safe to remove themselves, and the invariant "at least one on call" is violated. Row
locks do not help because they write disjoint rows. Only serialisable isolation (or an
explicit lock on the whole set) prevents it.
</details>

**2. What does repeatable read actually guarantee in most engines?**

<details><summary>Answer</summary>

A stable snapshot for the transaction's reads — no non-repeatable reads, no read skew.
It does not prevent write skew, and depending on the engine it may not prevent lost
updates or phantoms. It is snapshot isolation, not serialisability.
</details>

**3. Why is 2PC considered dangerous?**

<details><summary>Answer</summary>

It is blocking: after prepare, participants hold locks until the coordinator decides.
If the coordinator fails, they block indefinitely (or until an operator intervenes),
taking down availability. It also adds a coordinator SPOF and 2× RTT latency.
</details>

**4. What is a compensating action, and how is it different from a rollback?**

<details><summary>Answer</summary>

A new forward business action that undoes the effect of a completed step — refund,
cancel, release. It is not a database rollback: the original step committed, other
observers may have seen it, and the compensation itself can fail and must be retried.
</details>

**5. Why does the outbox pattern exist?**

<details><summary>Answer</summary>

To publish an event if and only if the database transaction committed, without 2PC.
The event is written to an outbox table in the same local transaction; a separate
publisher reads the outbox and publishes, marking rows sent. It guarantees at-least-
once delivery and requires idempotent consumers.
</details>

### Round 2 · Apply

**6. Design a saga for "book flight + hotel + car." What happens if the car fails?**

<details><summary>Answer</summary>

Orchestrated saga: reserve flight → reserve hotel → reserve car. If the car reservation
fails, compensate in reverse: cancel hotel, cancel flight. Each compensation is
idempotent and retried until it succeeds, with an alert if it cannot. The user sees
either "booked" or "not booked, refund in progress" — never a partial state without a
recovery path.
</details>

**7. How do you guarantee an event is published exactly once relative to a DB commit?**

<details><summary>Answer</summary>

You cannot guarantee exactly-once delivery; you guarantee exactly-once *effect*. Write
the event to an outbox in the same transaction, publish at-least-once, and give each
event a stable ID that consumers deduplicate on. The consumer's side effect and its
dedup record are committed together.
</details>

**8. Your saga compensation fails. Now what?**

<details><summary>Answer</summary>

Retry with backoff, then escalate to a dead-letter state with an operator-visible
alert. The system is in a known inconsistent state that must be resolved manually or
by a reconciliation job. The design requirement is that every state is *reachable and
visible* — a saga that can silently wedge is worse than one that fails loudly.
</details>

**9. Rank read committed, snapshot, and serialisable by cost, and name what each leaves open.**

<details><summary>Answer</summary>

Read committed (cheapest): allows non-repeatable reads, phantoms, lost updates, write
skew. Snapshot/repeatable read (middle): allows write skew, sometimes lost updates.
Serialisable (most expensive): allows nothing, but aborts on conflicts and needs
retry logic. The cost is contention and abort rate, not just latency.
</details>

**10. Two concurrent transactions increment the same counter. Show the lost update and two fixes.**

<details><summary>Answer</summary>

Both read 10, both write 11, final value 11 instead of 12. Fixes: (a) atomic increment
`UPDATE t SET c = c + 1` (the DB does the read-modify-write under a lock); (b)
`SELECT ... FOR UPDATE` to serialise; (c) optimistic concurrency with a version column
and retry on mismatch.
</details>

### Round 3 · Break

**11. A long-running analytics query runs on your OLTP database. What breaks?**

<details><summary>Answer</summary>

It holds an old MVCC snapshot, so vacuum cannot reclaim dead rows — the table and
indexes bloat, and performance degrades for everyone. It also consumes I/O and buffer
pool. Under heavy write load it may hit "snapshot too old" and fail. Fix: run analytics
on a replica or a separate OLAP store, and cap transaction age.
</details>

**12. Your outbox publisher crashes after publishing but before marking rows sent. What happens?**

<details><summary>Answer</summary>

The event is published again on restart — a duplicate. This is expected: delivery is
at-least-once. Consumers must deduplicate by event ID. If they do not, you get double
side effects (double email, double charge). The outbox makes the duplicate *possible*;
idempotent consumers make it *harmless*.
</details>

**13. A distributed transaction spans two services and the network partitions after prepare. What is the state, and who resolves it?**

<details><summary>Answer</summary>

Participants hold locks and cannot proceed; the coordinator cannot reach them. The
system is blocked on those rows until the partition heals or an operator forces a
decision (commit or abort) based on the coordinator's durable log. This is exactly why
2PC is avoided: the resolution requires human judgment, and the blast radius is every
row the prepared transactions touched.
</details>

### Round 4 · Defend

**14. "Why not just use SERIALIZABLE everywhere and stop worrying?"**

<details><summary>Answer</summary>

Because serialisable aborts on conflicts, and under contention the abort-and-retry
rate can dominate your latency and throughput. It is the right default for
correctness-critical, low-contention paths (money, inventory), and the wrong default
for high-contention counters and feeds. The engineering move is to use the weakest
level that is provably correct for each path, and to document why.
</details>

**15. "Sagas are eventually consistent, so they're less correct than 2PC."**

<details><summary>Answer</summary>

They are differently correct. 2PC gives atomicity but can block indefinitely, which is
a correctness failure too — the system stops. Sagas give availability and a visible,
recoverable intermediate state. For business processes that span services and minutes,
an explicit "pending" state is more honest than a lock held across a network.
</details>
