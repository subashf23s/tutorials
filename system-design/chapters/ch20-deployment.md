# Ch 20 · Deployment and release engineering

> Part 4 · Reliability · ~90 min · Prereq: ch19

## Why this matters

Most outages are caused by changes, not by hardware. Deployment is therefore a
reliability discipline, not a build step: how you ship determines your blast radius,
your recovery time, and whether a schema change can take the site down.

The core idea: **deploy ≠ release**. Getting code onto servers and exposing it to users
are two separate, independently reversible operations.

## The model

### Containers and orchestration

- A container packages the app and its dependencies; it shares the host kernel, so it
  is isolation, not virtualisation.
- Orchestration decides: scheduling, health checks, rolling updates, resource
  requests/limits, eviction.
- **Requests** = what the scheduler reserves; **limits** = what the kernel enforces.
  Setting them wrong causes either OOM kills or noisy neighbours.

### Release strategies

| Strategy | How | Protects against | Cost |
|---|---|---|---|
| Recreate | Stop all, start all | Nothing | Downtime |
| Rolling | Replace N at a time | Capacity loss | Mixed versions live |
| Blue-green | Two environments, switch | Bad releases, instant rollback | 2× capacity |
| Canary | Send 1% → 5% → 25% → 100% | Bad releases, with evidence | Complexity, longer |

**Canary is only as good as its gate.** "Looks fine" is not a gate; an automatic
comparison of error rate, latency, and a business metric against the baseline is.

### Feature flags

Decouple deploy from release:

- Deploy dark, enable for internal users, then 1%, then everyone.
- Instant kill switch without a redeploy.
- **Flag debt**: every flag is a branch in the code and a state to test. Delete flags
  after rollout.

### Database migrations: expand-contract

Renaming `name` → `full_name` on a 500M-row table:

```
1. Add new column (nullable)              — no lock
2. Dual-write old and new                 — code change
3. Backfill in batches                    — background job
4. Switch reads to new                    — code change
5. Stop writing old                       — code change
6. Drop old column                        — after all versions stop using it
```

**Never** rename in place, add a `NOT NULL` with a default on a huge table, or create an
index without `CONCURRENTLY` in a single deploy. Each can lock the table for minutes.

### Backward/forward compatibility

During a rolling deploy, **two versions run simultaneously**. Every message, API
response, and database row must be readable by both.

- Additive fields only; never remove or repurpose.
- Consumers ignore unknown fields.
- Schema registry for events; version the event, not the code path.

### Configuration

- Config as code, reviewed and versioned.
- Environment parity: the same artifact promoted through environments, not rebuilt.
- Secrets from a manager, never baked into images.
- **The "works in staging" gap** is usually config drift or data shape, not code.

### Rollback

- **Code rollback**: redeploy the previous artifact — minutes.
- **Data rollback**: restore or reverse a migration — hours, and often lossy.
- Design every change so the code can roll back *without* the data rolling back. That is
  what expand-contract buys you.

### Chaos engineering

```
hypothesis → steady state → inject fault (small blast radius) → observe → revert
```

Run in production, during business hours, with a kill switch. Start with a single
instance, then an AZ. The goal is to find the failure before a customer does.

## Numbers to hold

- Rolling update: surge 25%, max unavailable 25%.
- Canary: 1% → 5% → 25% → 100% over 30–60 min.
- Blue-green needs 2× capacity during cutover.
- Adding a nullable column is fast; adding a default/index can lock for minutes.
- Rollback: < 5 min for code, hours for data.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Canary vs rolling | Safety, slow | Simple, riskier |
| Flags vs config | Instant kill, debt | Simpler, slower |
| Blue-green vs in-place | Instant rollback, 2× cost | Cheaper, riskier |
| Fast deploys vs stability | Velocity | Safety |

## Traps

- Destructive migration in the same deploy as the code that stops using the column.
- Assuming a deploy is atomic across services.
- Canary with no statistical gate.
- Feature flags never cleaned up.
- Rollback that does not restore data.
- Testing only the happy path in staging.

## Build

Take a service with a live database and perform an expand-contract rename while a load
generator runs. Prove zero failed requests. Then add a canary stage with automatic
rollback on error rate, and deliberately ship a bad version to watch it roll back.

---

## Grill bank

### Round 1 · Recall

**1. Rename a column on a 500M-row table with zero downtime. Sequence it.**

<details><summary>Answer</summary>

Add the new nullable column; dual-write both; backfill in batches; switch reads to the
new column; stop writing the old; drop the old column once no version reads it. Six
deploys, each independently reversible, and no step locks the table.
</details>

**2. What does "deploy ≠ release" mean?**

<details><summary>Answer</summary>

Deploying puts code on servers; releasing exposes it to users. Separating them with
feature flags means you can ship dark, enable gradually, and kill instantly without a
redeploy — and a bad deploy is not automatically a bad release.
</details>

**3. Why must every message be backward and forward compatible?**

<details><summary>Answer</summary>

Because during a rolling deploy, old and new versions run at the same time, and messages
may be produced by one and consumed by the other. Forward compatibility (old code
tolerates new fields) and backward compatibility (new code tolerates old messages) are
both required, or the deploy itself causes errors.
</details>

**4. What makes a canary gate real?**

<details><summary>Answer</summary>

An automatic comparison against the baseline on user-visible metrics — error rate,
latency percentiles, and a business metric — with a statistical threshold and an
automatic rollback. "It looked fine" is not a gate; it is a hope.
</details>

**5. Why is data rollback harder than code rollback?**

<details><summary>Answer</summary>

Code rollback is redeploying an artifact. Data rollback means reversing a migration or
restoring a backup, which can be slow, lossy, and may not be possible if the new code
wrote data the old code cannot read. Expand-contract exists so code can roll back
without touching data.
</details>

### Round 2 · Apply

**6. Your canary looks fine at 1% but breaks at 25%. What did the canary miss?**

<details><summary>Answer</summary>

Either the fault only manifests under load (a race, a connection-pool exhaustion, a
cache stampede), or 1% of traffic was not representative (a different region, device, or
tenant), or the gate window was too short to catch it. Fix: longer windows, segmented
canaries by cohort, and load-aware gates.
</details>

**7. Design a rollback for a release that also ran a migration.**

<details><summary>Answer</summary>

Make the migration additive and backward compatible, so the previous code version can
run against the new schema. Then rollback is just redeploying the old artifact — no data
change. If the migration was destructive, you cannot roll back safely; you must roll
forward with a fix. That is why destructive migrations are separated from code deploys.
</details>

**8. Two versions of your service run simultaneously. What breaks in your message format?**

<details><summary>Answer</summary>

If the new version writes a field the old one does not expect and rejects, or removes a
field the old one requires, consumers fail. Also enum changes, type changes, and
required-field additions. Fix: additive-only evolution, ignore-unknown-fields, schema
registry with compatibility checks in CI.
</details>

**9. When is blue-green the wrong choice?**

<details><summary>Answer</summary>

When you cannot afford 2× capacity, when the data layer is shared and stateful (the
"blue" and "green" apps write the same DB, so the switch is not atomic), or when the
change is a long-running migration rather than a code swap. It also does not help with
schema incompatibility.
</details>

**10. How do you test disaster recovery without causing one?**

<details><summary>Answer</summary>

Game days in a sandboxed copy of production, restore drills into a clean environment,
fault injection with a small blast radius and a kill switch, and periodic failover
exercises during business hours with comms. The rule: test the recovery path, not just
the backup, and measure the time it actually takes.
</details>

### Round 3 · Break

**11. A deploy passes health checks but 10% of requests fail. What is happening?**

<details><summary>Answer</summary>

The health check exercises a path that works (a simple endpoint) while a specific
feature, dependency, or data shape fails. Common causes: a config value missing in the
new environment, a new code path hitting an unindexed query, or a version skew with a
downstream service. Fix: canary with real traffic and a business-metric gate, plus
health checks that exercise critical dependencies.
</details>

**12. Your feature flag service is down. What happens?**

<details><summary>Answer</summary>

If flags are evaluated remotely per request, every request fails or hangs. Correct
design: SDK caches flag values locally with a default, evaluates locally, and streams
updates; if the service is unreachable, it serves the last known values. Flags must
never be a synchronous dependency on the request path.
</details>

**13. You need to roll back but the new version already processed events. What now?**

<details><summary>Answer</summary>

You cannot un-process them; you need a forward fix or a compensating action. This is why
event schemas and side effects must be versioned and idempotent, and why destructive
changes are staged. The rollback plan must state which side effects are irreversible.
</details>

### Round 4 · Defend

**14. "Why not just deploy everything at once? Rolling is slow."**

<details><summary>Answer</summary>

Because all-at-once makes the blast radius 100% and the recovery a full redeploy, while
rolling limits both. The speed difference is minutes; the difference in a bad release is
the whole user base. If the change is truly low-risk, a flag lets you deploy instantly
and still control exposure.
</details>

**15. "Feature flags add branches and complexity — why not just deploy and roll back?"**

<details><summary>Answer</summary>

Because rollback is minutes and coarse, while a flag is instant and per-cohort. For a
risky change you want to enable for 1% and kill in seconds without a deploy. The
complexity is real, which is why flags must be deleted after rollout — a permanent flag
is a permanent branch.
</details>
