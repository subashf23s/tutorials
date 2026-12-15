# Ch 32 · Case study: ride-hailing

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch24, ch11, ch13

## The prompt

"Design a ride-hailing service: riders request, drivers accept, both track the trip,
payment settles at the end. Scale to 1M active drivers."

## Requirements

- 1M drivers pinging location every 4 s.
- 10M rides/day.
- Match within ~10 s; ETA accuracy matters.
- Trip state must be durable and recoverable.

## The design

### 1. Location ingestion

```
driver app → location service → in-memory geo grid (H3/geohash) → TTL
                              ↘ stream → analytics/history
```

- 250k writes/s into memory, not a database.
- Current location is a cache with a staleness budget (~10 s).
- History is async and sampled.

### 2. Matching

```
rider request
  → geo query (cell + neighbours) → candidate drivers
  → filter (available, capacity, direction)
  → score (ETA, distance, rating, fairness)
  → atomic claim (lease)
  → notify driver, start accept timer
```

- The **claim** is a conditional update or lease: exactly one rider wins a driver.
- Accept timeout (e.g. 15 s) → release and try the next candidate.

### 3. Trip state machine

```
requested → matched → driver_arriving → in_progress → completed → settled
                ↘ cancelled
```

- Durable state in a transactional store, keyed by `trip_id`.
- Every transition is an event (for analytics, billing, support).
- Idempotent transitions: a duplicate "complete" event must not double-charge.

### 4. ETA and routing

- Preprocessed road graph for fast shortest paths.
- Live traffic adjusts weights; ETA is an estimate with an error band.
- Recompute ETA on a cadence during the trip.

### 5. Surge

- Aggregate supply/demand per cell over a sliding window.
- Multiplier with hysteresis; publish to a fast store.
- Cap and smooth to avoid oscillation and user shock.

### 6. Payments

- Authorization at trip start, capture at completion (see ch33).
- Idempotent charge keyed by `trip_id`.
- Reconciliation job for mismatches.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Location store | In-memory grid | 250k writes/s |
| Match claim | Atomic lease | Exactly one winner |
| Trip state | Durable transactional store | Money and support |
| Surge | Windowed aggregation + cache | Real-time, cheap reads |

## Failure modes

- **Two riders, one driver** → lease violation; must be impossible.
- **Driver app offline mid-trip** → trip continues on server state; reconcile on reconnect.
- **Location staleness** → dispatch to a moved driver; TTL and freshness checks.
- **Payment double-charge** → idempotency key on `trip_id`.

## Grill

**1. Two riders match the same driver. What happens?**
<details><summary>Answer</summary>
The claim is an atomic conditional update (`WHERE trip_id IS NULL`) or a lease with a fencing
token. Exactly one succeeds; the other gets a conflict and retries with the next candidate. The
loser must never see "matched" for a driver they did not get.
</details>

**2. How do you compute surge per cell in real time?**
<details><summary>Answer</summary>
Stream supply (available drivers) and demand (requests) per cell over a sliding window, compute
the ratio, map to a multiplier with hysteresis, and publish to a cache keyed by cell. The read
path is a lookup, not an aggregation.
</details>

**3. Where does trip state live, and how do you recover it?**
<details><summary>Answer</summary>
A transactional database (sharded by `trip_id`), with every transition as an event. Recovery is
replaying the event log or reading the current state. In-flight trips survive a matching-service
restart because state is not in the matcher's memory.
</details>

**4. Design the accept timeout and reassignment.**
<details><summary>Answer</summary>
On dispatch, set a timer (e.g. 15 s). If the driver does not accept, release the lease and offer
to the next candidate. Use a durable timer/queue, not an in-memory sleep, so a restart does not
strand the request.
</details>

**5. A driver's phone loses connectivity mid-trip. What does the rider see?**
<details><summary>Answer</summary>
The trip continues on server state; the rider sees the last known location with a staleness
indicator. On reconnect, the driver app syncs state. Support can intervene. The design must not
depend on continuous connectivity for correctness.
</details>

**6. How do you prevent double-charging at trip end?**
<details><summary>Answer</summary>
Idempotent capture keyed by `trip_id`: the payment service deduplicates by key, so a retried
"complete" event charges once. The trip state machine also enforces a single `settled`
transition.
</details>

**7. Location writes are 250k/s. Why not write to Postgres?**
<details><summary>Answer</summary>
Because 250k durable indexed writes/s is far beyond a single primary and pointless for
ephemeral data. The current location is a cache with a short TTL; only trips and billing need
durable storage.
</details>

**8. Your ETA is 30% off at rush hour. What do you do?**
<details><summary>Answer</summary>
Use live traffic data, model turn/segment delays, widen the error band, and recalibrate against
actual trip durations. Show a range rather than a point. ETA is a prediction with a feedback
loop, not a constant.
</details>

**9. "Why not let drivers and riders negotiate directly?"**
<details><summary>Answer</summary>
Because it moves matching to the client, where you lose global optimisation (supply/demand
balance), fairness, and abuse protection. The platform's value is the matching and pricing
algorithm; peer negotiation is a different product with different failure modes.
</details>
