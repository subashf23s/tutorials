# Ch 09 · Replication

> Part 2 · Distributed data · ~90 min · Prereq: ch08

## Why this matters

Replication is how you get durability, read scale, and geographic locality — and it
is where most "we're highly available" claims turn out to be false. The question is
never "do you replicate?" It is "what exactly does a client see when the leader
dies?" If you cannot answer that in one sentence, you do not have a replication
story.

## The model

### Single-leader

All writes go to one node; replicas apply the log.

| Mode | Write latency | Loss on leader failure | Availability |
|---|---|---|---|
| Async | Fast (local commit) | The un-replicated tail | High |
| Sync | +1 RTT to replica | None (replica has it) | Lower (needs a live replica) |
| Semi-sync | +1 RTT to *one* replica | None for that replica | Medium |

**Async is the default in most systems**, which means every async-replicated system
has a non-zero, load-dependent loss window. Say the number.

### Replication lag and its three anomalies

1. **Read-your-writes** — you write, then read a lagging replica, and see your write
   missing.
2. **Monotonic reads** — you read a newer value, then a later read hits a more-lagging
   replica and goes backwards in time.
3. **Consistent prefix** — causally ordered events appear out of order across
   partitions.

Each has a session-level fix: route the user to the leader for N seconds after a
write, pin a user to a replica, or track a version per session.

### Multi-leader

Writes accepted in multiple places, conflicts resolved later.

- **Use case:** offline-first apps, multi-region write locality.
- **Cost:** write conflicts. Resolution options: last-write-wins (lossy, clock-based),
  version vectors (detect, then app resolves), CRDTs (merge automatically).
- **The trap:** LWW silently discards data and depends on synchronized clocks.

### Leaderless (Dynamo-style)

Client writes to N replicas, waits for W acks; reads from R replicas, waits for R
responses.

**`R + W > N`** guarantees the read and write sets overlap — at least one replica in
the read set has the latest write. It does **not** by itself give you
linearisability: concurrent writes, non-monotonic read sets, and missing read repair
can still return stale or conflicting data.

Mechanisms:

- **Sloppy quorum + hinted handoff** — accept writes on non-home nodes during a
  partition, hand off later. Improves availability; weakens the quorum guarantee.
- **Read repair** — on read, reconcile divergent replicas.
- **Anti-entropy** — background Merkle-tree comparison to find and fix divergence.

### Failover

The dangerous sequence:

```
1. Leader stops heartbeating
2. Replicas elect a new leader (after a timeout)
3. Clients redirect
4. Old leader wakes up and still thinks it is leader
```

Step 4 is **split-brain**. The fix is **fencing**: a monotonically increasing epoch or
token, and every storage node rejects writes with a stale token. Without fencing, a
paused process can write after losing leadership.

Also: failover loses the async tail, and a lagging replica promoted to leader serves
stale data until it catches up.

### Log formats

- **Statement-based** — replay the SQL; breaks on non-determinism (`NOW()`, `RAND()`).
- **WAL shipping** — physical page changes; fast, engine-specific.
- **Logical/row-based** — row before/after images; portable, enables CDC.
- **Trigger-based** — application-level; flexible, slow, error-prone.

## Numbers to hold

- Cross-AZ RTT ~1–2 ms; cross-region ~100 ms.
- Async lag: ms normally, seconds under load, unbounded during catch-up.
- Semi-sync write latency = 1 cross-AZ RTT.
- Quorum write latency = slowest of the W replicas.
- Failover detection: 3–10 s heartbeat timeout typical.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Sync vs async | No data loss, slower writes | Fast, bounded loss window |
| Single vs multi-leader | Simple, one write point | Local writes, conflict resolution |
| Larger W vs larger R | Safer writes, slower | Fresher reads, slower |
| Sloppy quorum | Available during partition | Weaker consistency guarantee |

## Traps

- Claiming strong consistency with async replicas.
- Forgetting that failover loses the un-replicated tail.
- Assuming `R + W > N` is sufficient (it is not, without read repair and monotonic
  writes).
- Promoting a lagging replica without a staleness check.
- No fencing token → two leaders.
- LWW with unsynchronized clocks.

## Build

Run Postgres with a primary and one async replica. Kill the primary mid-write, promote
the replica, and count the lost writes. Repeat with `synchronous_commit=remote_write`
and measure the latency delta. Write down the RPO you actually achieved.

---

## Grill bank

### Round 1 · Recall

**1. With async replication, what does a client lose when the leader dies?**

<details><summary>Answer</summary>

Every write that committed on the leader but had not yet been applied to the promoted
replica. The size is the replication lag at the moment of failure — milliseconds
normally, seconds under load, unbounded if the replica is behind. That is the RPO, and
it must be stated as a number, not "a little."
</details>

**2. State the three replication-lag anomalies and one fix each.**

<details><summary>Answer</summary>

Read-your-writes (read a replica before your write arrives) → route the user to the
leader for a window or track a per-session version. Monotonic reads (reads go backwards
in time) → pin a user to one replica. Consistent prefix (causal order broken) → read
causally related data from the same partition/replica.
</details>

**3. What does `N=3, W=2, R=2` guarantee, and what is the assumption?**

<details><summary>Answer</summary>

The read set and write set overlap (2+2 > 3), so at least one replica in every read
set has the latest acknowledged write. The assumptions: the replica set is fixed (no
sloppy quorum), writes are monotonic per key, and read repair or anti-entropy fixes
divergence. Without those, you can still read stale data.
</details>

**4. What is a fencing token and why is it required?**

<details><summary>Answer</summary>

A monotonically increasing number issued with leadership. Every write carries it, and
storage rejects writes with a token lower than the highest seen. This prevents a
paused or partitioned old leader from writing after a new leader has taken over —
without it, a distributed lock is not a lock.
</details>

**5. Why is last-write-wins dangerous?**

<details><summary>Answer</summary>

It resolves conflicts by discarding one write based on wall-clock timestamps, which
are not synchronized and can go backwards. It silently loses data and is
non-deterministic across replicas. It is acceptable only when losing a concurrent
write is genuinely fine (e.g. a presence timestamp), never for user data.
</details>

### Round 2 · Apply

**6. Design read-your-writes for a user who just updated their profile.**

<details><summary>Answer</summary>

On write, record a version (or timestamp) in the session. On subsequent reads, either
(a) route to the leader until the version is observed on a replica, (b) include the
version in the request and have the replica wait until it has caught up, or (c) serve
the user's own writes from a short-lived local cache. Option (a) is simplest; (b) is
most precise; (c) is cheapest but must expire.
</details>

**7. Two leaders accept conflicting writes to a shopping cart. Resolve it.**

<details><summary>Answer</summary>

A cart is a set of operations, so a CRDT-style merge (add-wins set, or union of items
with per-item tombstones) preserves both users' intent. LWW would drop items. For
quantity conflicts, use a per-item counter or a domain rule (max, or last explicit
set). The key insight: choose a data type whose merge matches the business semantics.
</details>

**8. How do you prevent two nodes both believing they are primary?**

<details><summary>Answer</summary>

A quorum-based election with terms (Raft/Paxos), plus fencing tokens at the storage
layer, plus a lease with a bounded clock assumption. The election prevents most cases;
fencing handles the paused-process case that elections cannot. Belt and braces,
because the failure is silent corruption.
</details>

**9. Your replica is 30 seconds behind. What do you do, and what do you tell users?**

<details><summary>Answer</summary>

Stop routing reads that require freshness to it; route them to the leader or a
less-lagged replica. If the lag is caused by load, shed read traffic or add replicas.
Tell users only if they can observe it — usually they cannot, but anything showing
"your recent activity" will look wrong, so either hide it or label it. The design fix
is a lag-aware router.
</details>

**10. Design replication for a system that must survive the loss of a region.**

<details><summary>Answer</summary>

At least three replicas across three AZs in two regions: synchronous within the
primary region (no data loss on AZ failure), asynchronous to the second region
(bounded loss on region failure, ~seconds). Failover promotes the second region,
accepting the async tail loss, and fencing prevents the old primary from writing.
State the RPO: seconds. State the RTO: minutes.
</details>

### Round 3 · Break

**11. The leader dies during a write. Walk me through what the client sees.**

<details><summary>Answer</summary>

The client's write was either (a) committed and replicated — it survives; (b) committed
locally but not replicated — it is lost, and the client may have received a success
that is later rolled back (the dangerous case); or (c) not committed — the client gets
a timeout or error and must retry idempotently. The design must make (b) either
impossible (sync) or detectable (idempotency keys + reconciliation).
</details>

**12. Your async replica is promoted but was 10 seconds behind. What is now wrong with the system?**

<details><summary>Answer</summary>

The new leader is missing 10 seconds of committed writes. Any read returns data that
was previously acknowledged as written — a durability violation visible to users.
Mitigations: a promotion guard that refuses if lag exceeds a threshold, a
reconciliation pass from the old leader's WAL if it survives, or accepting and
documenting the RPO. The worst response is to promote silently.
</details>

**13. A network partition splits 5 nodes into 3 and 2. What happens under Raft?**

<details><summary>Answer</summary>

The 3-node side has a quorum and elects/keeps a leader; it continues serving writes.
The 2-node side cannot elect a leader and rejects writes (it may serve stale reads if
configured). When the partition heals, the minority's uncommitted entries are
discarded and it catches up from the leader. This is the CP behaviour: availability is
sacrificed on the minority side.
</details>

### Round 4 · Defend

**14. "Why not use synchronous replication everywhere? It's safer."**

<details><summary>Answer</summary>

Because it makes write availability depend on the replica: if the sync replica is slow
or unreachable, writes block or fail. You have traded a data-loss risk for an
availability risk, and for most products an outage is worse than losing a second of
writes. Semi-sync (one sync replica, async for the rest) is usually the right middle.
</details>

**15. "Multi-leader gives us local writes everywhere — why not use it?"**

<details><summary>Answer</summary>

Because every multi-leader system must answer "what happens when two regions write the
same record?" That answer is either a conflict-resolution policy (which is application
semantics you now have to design) or silent data loss. It is worth it for offline-first
and truly local write workloads; for a normal CRUD app it is a large complexity bill
for latency you could get from read replicas instead.
</details>
