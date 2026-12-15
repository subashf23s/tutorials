# Ch 12 · Consistency and consensus

> Part 2 · Distributed data · ~90 min · Prereq: ch09, ch11

## Why this matters

"We're eventually consistent" is the most abused sentence in system design. It is not
a property; it is a promise with a missing number. This chapter gives you the
vocabulary to state the promise precisely, and the judgment to know when coordination
is worth its latency.

Consensus is the machinery that makes strong guarantees possible. You will rarely
implement it; you will constantly decide whether to pay for it.

## The model

### The consistency spectrum

| Model | Guarantee | Cost |
|---|---|---|
| **Linearisable** | Every operation appears to happen atomically at a single point in time, in real-time order | Coordination per operation |
| **Sequential** | Operations appear in some total order consistent with each client's order | Coordination |
| **Causal** | Causally related operations are seen in order; concurrent ones may differ | Metadata, no coordination |
| **Eventual** | Replicas converge if writes stop | Cheap, unbounded staleness |

**Session guarantees** sit between these and are what users actually notice:

- **Read-your-writes** — you see your own writes.
- **Monotonic reads** — you never go backwards in time.
- **Monotonic writes** — your writes apply in the order you made them.
- **Writes-follow-reads** — a write after a read is ordered after it.

### CAP, correctly

CAP applies **only during a partition**. You choose:

- **CP**: refuse to serve on the minority side (correct, unavailable).
- **AP**: serve, possibly stale (available, incorrect).

"C" means **linearisable**, not "has some consistency." Most systems are neither purely
CP nor AP — they are per-operation.

**Why "pick two" is misleading:** you do not choose consistency and availability
independently; you choose what to do *when the network fails*. And most of the time
there is no partition, which is where PACELC comes in.

### PACELC

> **If Partition: choose Availability or Consistency. Else: choose Latency or
> Consistency.**

Even with a healthy network, strong consistency costs round trips. That is the trade
you make every day — not the rare partition.

### Clocks

- **Wall clock** — can jump backwards (NTP correction). Never use for ordering.
- **Monotonic clock** — never goes backwards, but is meaningless across machines.
- **Lamport clock** — logical counter; captures causality, not real time.
- **Hybrid logical clock (HLC)** — physical time plus logical counter; used by
  CockroachDB, etc.
- **Vector clock** — captures concurrency and causality; grows with the number of
  actors.

**The rule:** physical time is not a total order across machines. If you need ordering,
you need a logical mechanism or a single writer.

### Consensus (Raft, in plain language)

1. Nodes have **terms** (epochs).
2. A candidate requests votes; a **majority** elects it leader.
3. The leader appends entries to its log and replicates to followers.
4. An entry is **committed** when a majority has it.
5. Followers apply committed entries in order.

Properties:

- **Safety**: at most one leader per term; committed entries are never lost.
- **Liveness**: requires a majority to be reachable.
- **Cost**: one round trip to a quorum per write, plus fsync.

### What consensus is for

- Leader election
- Cluster membership and configuration
- Distributed locks (with fencing)
- Metadata: shard maps, schema versions, feature flags

**What it is not for:** high-volume data writes. etcd does ~10k writes/s; that is a
metadata budget, not a data budget.

### Fencing tokens

A lock alone is not enough. A process can pause (GC, VM migration) while holding a
lock, resume after the lock expired, and write anyway. The fix: the lock service
issues a monotonically increasing **fencing token**, and the storage rejects writes
with a token older than the highest it has seen.

### CRDTs

Conflict-free replicated data types merge without coordination:

- **G-counter** (grow-only), **PN-counter** (increment/decrement)
- **G-set**, **2P-set**, **OR-set**
- **LWW-register**, **multi-value register**
- Text: RGA, Yjs, Automerge

Cost: metadata grows with actors/history; not every data type has a CRDT; semantics
must match the business (an OR-set's "add wins" may not be what you want).

## Numbers to hold

- Raft write: 1 RTT to quorum + fsync — a few ms in-region, 50–100 ms cross-region.
- etcd/ZooKeeper: ~10k writes/s, metadata only.
- NTP drift: milliseconds to seconds; a stepped clock can jump.
- Vector clocks grow linearly with actor count.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Linearisable vs eventual | Simple reasoning, slow | Fast, app must handle staleness |
| Consensus per write vs metadata only | Correct, expensive | Fast, requires careful design |
| CRDT vs server merge | No coordination, larger payloads | Smaller, needs a leader |
| Lock vs lease+fencing | Simple | Correct under pauses |

## Traps

- Saying "we're CP" without saying what you do during a partition.
- Ordering by wall clock.
- Distributed locks without fencing.
- Assuming a quorum prevents stale reads without read repair.
- Using consensus for high-volume data.
- Treating CAP as a permanent three-way choice.

## Build

Run a 3-node etcd cluster. Kill the leader and observe the election (watch the term
change). Then implement a lock client and demonstrate the paused-process failure by
pausing the holder past the lease; show that fencing tokens prevent the stale write.

---

## Grill bank

### Round 1 · Recall

**1. State linearisability in one sentence a product manager would accept.**

<details><summary>Answer</summary>

"Every read sees the most recent write that finished before it started — as if there
were one copy of the data and operations happened one at a time." It is the
strongest, most intuitive consistency model, and it requires coordination.
</details>

**2. Why is CAP misleading? Give the PACELC version.**

<details><summary>Answer</summary>

CAP only describes behaviour during a partition and reduces a nuanced design space to
"pick two." It also uses "C" to mean linearisability, which most systems do not
provide. PACELC is better: during a Partition choose Availability or Consistency;
Else choose Latency or Consistency. The "else" branch is the trade you make every
day.
</details>

**3. What does Raft guarantee, and what does it require to make progress?**

<details><summary>Answer</summary>

It guarantees a single leader per term, agreement on a log, and that committed entries
are never lost. To make progress it requires a majority of nodes reachable; a minority
partition cannot elect a leader and cannot commit.
</details>

**4. Why is a distributed lock without a fencing token not a lock?**

<details><summary>Answer</summary>

Because the holder can pause (GC, VM freeze) past the lease expiry, another process
acquires the lock, and the original resumes and writes — two writers believe they hold
it. Fencing tokens make the storage reject the stale holder's writes, which is the
only way to enforce mutual exclusion across pauses.
</details>

**5. What is the difference between a Lamport clock and a vector clock?**

<details><summary>Answer</summary>

A Lamport clock is a single counter that gives a total order consistent with causality
but cannot tell you whether two events are concurrent. A vector clock tracks one
counter per actor, so it can detect concurrency (neither dominates), at the cost of
metadata that grows with the number of actors.
</details>

### Round 2 · Apply

**6. Design a distributed lock that survives a paused process.**

<details><summary>Answer</summary>

Lease-based lock in etcd with a TTL (e.g. 10 s) and keepalive. The lock service issues
a fencing token on acquisition (a monotonic revision). Every write to the protected
resource carries the token; storage rejects writes with a token below the highest
seen. On pause past the lease, another client acquires a higher token, and the paused
client's writes are rejected.
</details>

**7. Walk me through a Raft write from client to commit, naming each RTT.**

<details><summary>Answer</summary>

(1) Client sends to the leader (may be 1 RTT if redirected). (2) Leader appends to its
log and sends AppendEntries to followers — 1 RTT to the quorum. (3) Followers fsync and
ack. (4) Leader commits when a majority acks, applies, and responds to the client. So
~1 RTT to quorum + fsync, plus the client round trip. Cross-region quorum means that
RTT is ~100 ms.
</details>

**8. You need a globally consistent counter at 1M ops/s. Is consensus the answer?**

<details><summary>Answer</summary>

No. Consensus per increment would cap you at thousands of ops/s and add a quorum RTT
to each. Options: shard the counter and aggregate on read (approximate), use a CRDT
PN-counter and merge, or accept per-region counters with periodic reconciliation. The
requirement to question is "globally consistent" — exact global counts are rarely
needed in real time.
</details>

**9. Where would you use a CRDT, and what does it cost?**

<details><summary>Answer</summary>

Collaborative editing (text CRDTs), offline-first apps (sets, counters, registers),
presence, and shopping carts that merge across devices. Costs: metadata per actor and
per operation, larger payloads, garbage collection of tombstones, and a merge
semantics that must match the business (add-wins may be wrong).
</details>

**10. A read replica serves data 200 ms stale. Which session guarantee does that break?**

<details><summary>Answer</summary>

Read-your-writes, if the user wrote within the last 200 ms and reads from that replica.
It may also break monotonic reads if the user alternates between a fresh and a lagging
replica. The fix is routing or version-checking, not a stronger global model.
</details>

### Round 3 · Break

**11. A network partition splits your cluster 3–2. Both sides receive writes. What happens?**

<details><summary>Answer</summary>

Under Raft/consensus: the 3-side keeps a leader and commits; the 2-side cannot commit
and must reject writes (or serve stale reads if allowed). When healed, the minority's
uncommitted entries are discarded and it catches up. Under a multi-leader or
last-write-wins design, both sides accept writes and you get divergence or silent data
loss — which is the design choice you made.
</details>

**12. Your service uses wall-clock timestamps to order events. Clocks drift 2 seconds. What breaks?**

<details><summary>Answer</summary>

Events can be ordered incorrectly — a later event gets an earlier timestamp, so
consumers apply them out of order, and "latest" queries return the wrong row. If you
use LWW, the wrong write wins. The fix is logical ordering (sequence numbers,
Lamport/HLC) or a single writer per key.
</details>

**13. etcd is unavailable for 10 minutes. What breaks in your system?**

<details><summary>Answer</summary>

Anything that needs coordination: leader election, config changes, service discovery
updates, lock acquisition. Existing leaders with valid leases may continue (until the
lease expires), which is the design intent — the data plane keeps running while the
control plane is down. If your data path calls etcd per request, you have built a
consensus system into your hot path and this is an outage.
</details>

### Round 4 · Defend

**14. "Why not make everything linearisable? Correctness first."**

<details><summary>Answer</summary>

Because linearisability costs a quorum round trip per operation and makes availability
depend on a majority. At cross-region latency that is ~100 ms per write, and during a
partition you lose the minority. For feeds, likes, and presence, that is a large cost
for a guarantee users cannot perceive. I would use it where a stale read changes a
decision — money, inventory, permissions — and not elsewhere.
</details>

**15. "Eventual consistency means it's eventually correct, so it's fine."**

<details><summary>Answer</summary>

"Eventually" is not a bound. It can be milliseconds or never, depending on whether
anti-entropy runs and whether writes stop. The engineering statement must include the
window and the visibility: "replicas converge within 2 seconds; a user may see a stale
follower count for up to 2 seconds, but never a stale balance." Without that, eventual
consistency is an excuse.
</details>
