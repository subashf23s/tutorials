# Ch 21 · Capacity, cost, and disaster recovery

> Part 4 · Reliability · ~90 min · Prereq: ch02, ch18

## Why this matters

Two questions decide whether a design survives contact with a finance team and a
disaster: "what does it cost per request?" and "what happens if we lose a region?"
Both are answerable with arithmetic, and both are usually answered with vibes.

A senior designer can size a system, forecast its bill, and state RTO/RPO with a
straight face — and has actually restored a backup.

## The model

### Capacity planning

```
demand = users × actions per user × peak factor
cost per request = compute + storage + network + downstream
capacity = demand × (1 + headroom)
instances = capacity / per-instance throughput
```

- **Headroom 30–50%** above peak. Not waste: it is what keeps you off the queueing knee.
- **N+1** for redundancy: if you need N for load, run N+1 so one can fail.
- **Warm capacity** matters: autoscaling cannot cover a 10× spike in seconds.

### Autoscaling

- Signals: queue depth/lag, concurrency, custom metrics, then CPU.
- **Warm-up**: JVM 30–60 s, container 5–15 s, model load minutes.
- **Cooldowns**: scale out fast, scale in slowly.
- **Drain**: stop accepting, finish in-flight, then terminate.
- **Thrash**: hysteresis and a minimum instance count prevent oscillation.

### Load testing

- **Closed model**: fixed number of virtual users; throughput drops as latency rises.
- **Open model**: fixed arrival rate; latency rises as the system saturates. This is what
  real traffic does.
- **Coordinated omission**: closed-model tests understate latency. Use open models or
  correct for it.
- Test the **failure path**: what happens at 2× capacity, with a dependency down, with a
  cache cold.

### Cost model

| Line item | Driver | Lever |
|---|---|---|
| Compute | vCPU-hours | Right-size, spot, reserved |
| Storage | GB-month, IOPS | Tiering, compression, retention |
| Requests | API calls | Batching, caching |
| Egress | GB out | CDN, compression, regionality |
| Managed premium | Convenience | Build vs buy |
| Observability | Series, GB ingested | Sampling, retention |

**Cost per request / per user / per tenant** is the number to track. It makes cost a
product decision rather than a monthly surprise.

### Multi-region topologies

| Topology | RTO | RPO | Consistency | Cost |
|---|---|---|---|---|
| Single region | Hours–days | Hours | Strong | 1× |
| Active-passive (warm) | Minutes–hours | Seconds–minutes | Strong (one writer) | ~1.5× |
| Active-passive (hot) | Minutes | Seconds | Strong (one writer) | ~2× |
| Active-active | Seconds | ~0 (with conflict handling) | Eventual or consensus | ~2×+ |

### RTO and RPO

- **RTO** — how long until service is restored.
- **RPO** — how much data you can lose, measured in time.

They are business decisions with engineering consequences. "Zero RPO, zero RTO" means
synchronous active-active and a very large bill.

### Backups

- Full + incremental; point-in-time recovery via WAL/binlog.
- **Restore drills**: a backup you have not restored is a hypothesis.
- Backups must be in a different failure domain (region, account) from the primary.
- Encrypt and test the restore of encryption keys too.

### Failure domains and cells

- **Cell-based architecture**: partition users into cells, each with its own stack. A
  failure affects one cell, not everyone.
- **Shuffle sharding**: assign each tenant a random subset of workers so no two tenants
  share the same failure set.
- Blast radius becomes a design parameter you choose.

## Numbers to hold

- Headroom 30–50%; N+1 = 2× capacity for 2 replicas.
- RPO: seconds (sync), minutes (async), hours (snapshot).
- RTO: seconds (active-active), minutes (hot standby), hours (warm), days (cold).
- Cross-region replication adds ~100 ms to writes.
- Egress is often 20–50% of a media company's bill.
- Spot saves 60–90%, can vanish in ~2 minutes.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Active-active vs passive | Low RTO, hard consistency | Simple, RTO in minutes |
| Over-provision vs autoscale | Reliable, expensive | Cheap, slow to react |
| Backup frequency | Low RPO | Cost and load |
| Cells | Small blast radius | Operational overhead |

## Traps

- RTO/RPO nobody has tested.
- A "warm standby" that has never taken traffic.
- Backups in the same region as the primary.
- Autoscaling that cannot keep up with a viral spike.
- Forgetting egress in the cost model.
- Designing for average load.

## Build

Build a capacity model for one system: demand, per-request cost, instances, storage
growth, monthly cost. Load-test to 2× peak and compare predicted vs actual. Then restore
a backup into a clean environment and time it — that is your real RTO.

---

## Grill bank

### Round 1 · Recall

**1. Define RTO and RPO and give a typical pair for a payments system.**

<details><summary>Answer</summary>

RTO = time to restore service; RPO = acceptable data loss window. For payments: RPO near
zero (synchronous replication, no lost transactions) and RTO of minutes (hot standby or
active-passive with automated failover). The cost is roughly 2× infrastructure and
cross-region write latency.
</details>

**2. Why 30–50% headroom rather than 0%?**

<details><summary>Answer</summary>

Because latency rises non-linearly with utilisation — at 80% you are already at ~4× the
queueing delay of an idle system, and at 90% ~9×. Headroom keeps you off the knee,
absorbs spikes, and allows one instance to fail without saturation.
</details>

**3. What is the difference between a backup and disaster recovery?**

<details><summary>Answer</summary>

A backup is a copy of data. DR is the ability to run the system in another failure domain
within the RTO — which includes infrastructure, configuration, dependencies, DNS, and
tested runbooks. Many teams have backups and no DR.
</details>

**4. What is a cell-based architecture and what does it buy?**

<details><summary>Answer</summary>

Partition users into independent cells, each with its own compute and data. A failure
affects one cell (a fraction of users) instead of the whole system. It buys a bounded
blast radius at the cost of more operational surface and cross-cell features.
</details>

**5. Why is egress often the largest cloud line item?**

<details><summary>Answer</summary>

Because data leaving a region or provider is charged per GB, and media, APIs, and
cross-region replication move enormous volumes. Compute is amortised and right-sizable;
egress scales with users and payload size. CDNs, compression, and regionality are the
levers.
</details>

### Round 2 · Apply

**6. Size a system for 100k QPS peak with 100 ms p99.**

<details><summary>Answer</summary>

Little's Law: concurrency = 100,000 × 0.1 = 10,000 in flight. With 70% utilisation target,
capacity for ~14,300 concurrent. If one instance handles 500 concurrent at p99, you need
~29 instances plus N+1 ≈ 30. Then check the downstream: 100k QPS to a database is
impossible, so the design needs caching and read replicas — the instance count is the
easy part.
</details>

**7. Your cloud bill doubled with flat traffic. Where do you look, in order?**

<details><summary>Answer</summary>

(1) Egress — a new feature or a misconfigured CDN. (2) Storage growth — logs, snapshots,
old indexes. (3) Idle/over-provisioned compute — autoscaling limits, zombie instances.
(4) Observability — cardinality explosion. (5) Managed service tier changes. Tag costs by
service to answer this in minutes instead of weeks.
</details>

**8. Active-active across two regions: what breaks first?**

<details><summary>Answer</summary>

Data consistency: two writers for the same record. You either need consensus (adds
cross-region latency to writes) or conflict resolution (eventual consistency, merge
rules). The second thing to break is capacity planning — you must handle the loss of one
region, so each region runs at ~60% utilisation.
</details>

**9. A region goes down at 2 a.m. Walk through failover.**

<details><summary>Answer</summary>

Detection (health checks/DNS, 1–5 min), decision (automated or human), promote the
standby (DB failover, accept RPO loss), repoint traffic (DNS/GSLB — minutes, cached
TTLs), verify (synthetic checks), communicate (status page). Then reconcile the lost
writes and restore the failed region as the new standby. The measured time is your real
RTO.
</details>

**10. When is over-provisioning cheaper than autoscaling?**

<details><summary>Answer</summary>

When the workload is spiky and unpredictable (autoscaling cannot warm up in time), when
the cost of a cold start is high (JVM, model load), when the baseline is already high so
the idle fraction is small, or when the operational complexity of autoscaling exceeds
the savings. For steady load, reserved capacity is cheaper than elastic.
</details>

### Round 3 · Break

**11. Your backup restore takes 9 hours and your RTO is 1 hour. What do you do?**

<details><summary>Answer</summary>

The RTO is not met — that is a finding, not an incident. Options: continuous replication
to a standby (RPO seconds, RTO minutes), smaller/faster restore units (per-tenant or
per-shard restore), pre-warmed infrastructure, or a documented RTO change with the
business. The key is that the number came from a *test*, not a guess.
</details>

**12. A viral spike is 20× normal traffic. Autoscaling adds 3 instances in 2 minutes. What happens?**

<details><summary>Answer</summary>

The system saturates long before capacity arrives: queues grow, latency explodes, and
retries amplify. Mitigations: pre-warmed capacity for known events, aggressive load
shedding and admission control, caching, and graceful degradation (serve stale, disable
non-critical features). Autoscaling is for gradual growth, not spikes.
</details>

**13. Your DR region has never taken production traffic. What is the risk?**

<details><summary>Answer</summary>

It is untested: missing config, wrong secrets, incompatible schema version, insufficient
capacity, DNS not pointing there, dependencies not replicated. The first real failover
becomes a debugging session during an outage. Fix: regular failover drills, shadow
traffic, and a "game day" that actually moves traffic.
</details>

### Round 4 · Defend

**14. "Why not just run active-active everywhere for zero RTO?"**

<details><summary>Answer</summary>

Because active-active for stateful data means either consensus on every write (adding
~100 ms cross-region and losing availability during partitions) or conflict resolution
(which is application semantics you now own). It doubles cost and operational
complexity. It is right for a small number of latency-critical, partition-tolerant
systems, not as a default.
</details>

**15. "Capacity planning is guessing — why not just autoscale?"**

<details><summary>Answer</summary>

Autoscaling reacts; capacity planning decides what you can survive. You still need to
know the per-instance throughput, the headroom, and the downstream limits to set the
minimum and maximum — otherwise autoscaling oscillates or scales into a database that
cannot take it. Planning is how you know the system will behave before the spike.
</details>
