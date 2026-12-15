# Ch 35 · Architecture at organisation scale

> Part 7 · Mastery · ~90 min · Prereq: all of Parts 1–5

## Why this matters

Up to here, the constraint was technical. At organisation scale, the constraint is
people: who owns what, who can deploy independently, and how many teams can touch a
change before it ships. Architecture is the shape of the communication structure, and
Conway's Law is not a metaphor.

This chapter is about drawing boundaries that survive team growth — and about not
distributing when you do not have to.

## The model

### The actual trade

| | Monolith | Modular monolith | Microservices |
|---|---|---|---|
| Deploy | One unit | One unit, modules | Independent |
| Coupling | Compile-time | Interface | Network |
| Failure | One process | One process | Partial |
| Debugging | A stack trace | A stack trace | Distributed tracing |
| Team scale | Up to ~20–30 | ~30–100 | 100+ |
| Operational cost | Low | Low | High |

**Default to a modular monolith.** Split when the *organisation* needs it — when teams
block each other on deploys — not because a blog post said so.

### Service boundaries

- **Bounded context** (DDD): a model with a consistent meaning of its terms.
- **Data ownership**: each service owns its data; others access it via API/events, never
  via shared tables.
- **Deploy independence**: a service is only a service if it can deploy alone.
- **The test**: can you change it without coordinating a release with another team?

### The distributed monolith anti-pattern

Services that must deploy together, share a database, or call each other synchronously in
a chain. You have all the cost of distribution and none of the benefit.

Symptoms: a shared schema, a release train, a "service" that cannot be deployed alone,
synchronous call chains five deep.

### Sync vs async

- **Sync** (HTTP/gRPC): simple, immediate, couples availability and latency.
- **Async** (events/queues): decoupled, buffered, eventually consistent, harder to
  reason about.

A 5-deep synchronous chain at 99.9% each is ~99.5% end-to-end; add latency and you have a
fragile system. Prefer async for cross-domain workflows.

### Shared databases

The boundary violation. Two services writing one table means:
- schema changes require coordination,
- one team's query takes down another,
- the "service" cannot deploy alone.

Migration: assign ownership, expose an API, dual-write during transition, then revoke
direct access.

### Platform teams

Centralise what benefits from consistency: CI/CD, observability, identity, base
infrastructure. Leave product logic to product teams. The failure mode is a platform team
that becomes a ticket queue — measure its self-service rate, not its ticket throughput.

### Cell-based architecture and shuffle sharding

- **Cells**: partition customers into independent stacks; a failure affects one cell.
- **Shuffle sharding**: assign each tenant a random subset of workers; two tenants rarely
  share the same failure set, so a bad tenant or a bad worker affects few.

These make blast radius a design parameter rather than an accident.

### Multi-tenant isolation at org scale

| Model | When |
|---|---|
| Shared everything | Self-serve, long tail |
| Shared compute, isolated data | Most SaaS |
| Dedicated cells | Large/regulated tenants |
| Dedicated deployment | Enterprise contracts |

The enterprise tenant demanding dedicated infrastructure is a pricing problem as much as
an architecture one.

### Migration: strangler fig

```
1. Identify a bounded context
2. Route a small slice of traffic to the new service
3. Dual-write or CDC to keep data in sync
4. Increase traffic, compare, roll back if needed
5. Remove the old path
```

Never a big-bang rewrite. The old system is the fallback until the new one is proven.

### ADRs

An Architecture Decision Record captures: context, decision, alternatives considered, and
consequences. The value is in the *rejected* options — six months later, someone will ask
"why didn't we use X?"

## Numbers to hold

- Team size 5–8 per service ownership unit.
- Cross-service call adds ~1–5 ms plus failure probability.
- 20 services at 99.9% in a chain ≈ 98% end-to-end.
- Strangler migration of a large monolith: 12–24 months.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Monolith vs services | Simplicity | Autonomy |
| Platform vs team-owned | Consistency | Velocity |
| Sync vs async | Simple, coupled | Decoupled, eventual |
| Isolation vs sharing | Safety, cost | Efficiency |

## Traps

- Splitting by layer (UI service, logic service, data service) instead of domain.
- Services sharing a database.
- Distributed transactions as the integration pattern.
- Microservices before product-market fit.
- A platform team that becomes a ticket queue.
- Migration with no rollback.

## Build

Take a real monolith (or a large open-source app) and write a strangler-fig migration plan
for one bounded context: boundary, data ownership, dual-write, shadow read, cutover,
rollback. Then estimate the team-months and decide whether it is worth it.

---

## Grill bank

### Round 1 · Recall

**1. What makes a service a service?**

<details><summary>Answer</summary>

Deploy independence plus data ownership: it can be changed and deployed without
coordinating a release with another team, and it owns its data (others use its API/events,
not its tables). Without both, it is a module with a network hop.
</details>

**2. What is a distributed monolith?**

<details><summary>Answer</summary>

A system split into services that must still deploy together, share a database, or call
each other synchronously in a long chain. It has the operational cost of distribution and
the coupling of a monolith, which is the worst of both.
</details>

**3. Why is a shared database a boundary violation?**

<details><summary>Answer</summary>

Because two teams now depend on one schema and one query workload: a migration requires
coordination, a heavy query from one service degrades the other, and neither can deploy
alone. Data ownership is what makes independent deploys possible.
</details>

**4. What is a bounded context?**

<details><summary>Answer</summary>

A boundary within which a domain model has one consistent meaning — "customer" means the
same thing inside, and may mean something different outside. It is the natural unit for a
service boundary, because it minimises cross-boundary translation.
</details>

**5. How does cell-based architecture reduce blast radius?**

<details><summary>Answer</summary>

By partitioning users into independent stacks (cells) so a failure — bad deploy, overload,
data corruption — affects one cell instead of everyone. The cost is more infrastructure and
harder cross-cell features.
</details>

### Round 2 · Apply

**6. 500k-line monolith, 40 engineers. Split or not?**

<details><summary>Answer</summary>

Not wholesale. 40 engineers can work in a modular monolith with clear module boundaries and
independent deploy pipelines per module if needed. Split only the parts where teams block
each other on deploys or where scaling/failure isolation demands it. A full split is a
multi-year programme with a large operational bill.
</details>

**7. How do you find the right service boundary in an unfamiliar domain?**

<details><summary>Answer</summary>

Follow the data and the change cadence: what changes together, what is read together, where
transactional invariants live. Interview the domain experts for the terms that mean
different things to different teams — those are the boundaries. Then validate with a
strangler slice before committing.
</details>

**8. Two services share a table. How do you untangle it?**

<details><summary>Answer</summary>

Assign an owner. The other service gets an API (or events) and stops reading the table
directly. During transition, dual-write or CDC keeps a read model in sync, then revoke
access. The hard part is the queries the non-owner needs — those become API contracts.
</details>

**9. Design multi-tenant isolation for 10k B2B customers plus one enterprise demanding dedicated infra.**

<details><summary>Answer</summary>

Tiered: shared compute + shared schema for the long tail, schema/database-per-tenant for
mid-tier, and a dedicated cell (or deployment) for the enterprise contract. The isolation
level becomes a pricing tier. The architecture must support all three without forking the
codebase.
</details>

**10. When is a cell-based architecture worth the cost?**

<details><summary>Answer</summary>

When a single failure can affect all customers and the business cost of that is high —
large-scale consumer or B2B SaaS with strict availability. It is not worth it for a small
product where the operational overhead exceeds the risk.
</details>

### Round 3 · Break

**11. A service you split now needs a transaction across two others. What went wrong?**

<details><summary>Answer</summary>

The boundary cut through a transactional invariant — the three pieces should have been one
service, or the operation should be a saga with explicit states. The lesson: boundaries
follow invariants, not org charts alone.
</details>

**12. During a strangler migration, the new service and old system diverge. How do you detect it?**

<details><summary>Answer</summary>

Shadow reads comparing responses, CDC-based reconciliation, and a dual-write consistency
check. Cut over only when divergence is zero (or below a threshold) over a sustained period.
Divergence discovered after cutover is an incident.
</details>

**13. A platform team becomes a ticket queue. What do you change?**

<details><summary>Answer</summary>

Shift from doing to enabling: self-service tooling, golden paths, and documented patterns
instead of per-team work. Measure self-service adoption and lead time, not ticket throughput.
If the platform cannot scale without hiring linearly, it is a bottleneck, not a platform.
</details>

### Round 4 · Defend

**14. "Microservices are the industry standard — why keep a monolith?"**

<details><summary>Answer</summary>

Because distribution is a cost you pay for autonomy, and autonomy only pays when teams
actually block each other. A modular monolith with clear boundaries gives most of the
benefit with a fraction of the operational cost. I would split when a measured coordination
problem appears, not in anticipation of one.
</details>

**15. "Why not just let each team own its own database and API from day one?"**

<details><summary>Answer</summary>

Because it multiplies the number of systems, consistency models, and failure modes before
you have the traffic or the team count to justify them. Start with one database and clear
module ownership; split data when a boundary is proven and the ownership is stable.
</details>
