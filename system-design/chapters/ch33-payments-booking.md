# Ch 33 · Case study: payments and booking

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch11, ch14, ch16

## The prompt

"Design two things that share a hard problem: a payment system (charge exactly once) and
a ticket-booking system (sell a seat exactly once)."

## Requirements

**Payments:** idempotent charges, a ledger, refunds, webhooks, reconciliation.
**Booking:** 100k users competing for 10k seats, no oversell, holds expire.

## The design — payments

### 1. State machine

```
created → authorized → captured → settled
                ↘ voided        ↘ refunded
```

Every transition is an event; the current state is derivable.

### 2. Double-entry ledger

- Append-only entries; every transaction has balanced debits and credits.
- Balance = sum of entries, never a mutable "balance" column (or a cached projection).
- Immutable, auditable, and reconcilable.

### 3. Idempotency

```
POST /charges  Idempotency-Key: <uuid>
```

- Store the key with the request fingerprint and the response.
- Duplicate key + same body → return the stored response.
- Duplicate key + different body → 409.
- The key store and the charge must be atomic (same DB transaction) or the retry can
  double-charge.

### 4. Exactly-once money movement

You get exactly-once *effect*:

- Each charge has a unique `payment_id` used as the idempotency key downstream.
- The ledger insert is the authoritative "charged" event.
- Retries are safe at every hop.

### 5. Webhooks and reconciliation

- Outbound webhooks with retries and signatures; consumers dedup by event ID.
- A daily reconciliation job compares the ledger to the provider's settlement report;
  mismatches are alerts, not surprises.

### 6. PCI scope

- Tokenise card data at the edge; never let it touch your servers.
- Use the provider's hosted fields or SDK.

## The design — booking

### 1. Seat locking

| Approach | How | Trade |
|---|---|---|
| Pessimistic | `SELECT ... FOR UPDATE` on the seat row | Simple, contention |
| Optimistic | Version column, retry on conflict | Fast, retries under contention |
| Hold table | Insert a hold with TTL and a unique constraint | Clean expiry, extra table |

For a high-demand drop, a **hold** with a TTL (5–10 min) is best: the unique constraint on
`(event_id, seat_id)` guarantees no oversell, and expiry frees abandoned carts.

### 2. Flow

```
1. Reserve: insert hold (unique constraint) + TTL
2. Pay: idempotent charge
3. Confirm: convert hold to booking (transactional)
4. Expire: background job releases expired holds
```

### 3. High-demand fairness

- Queue users at the edge (virtual waiting room) to bound concurrency.
- Rate-limit per user.
- Randomise or batch allocation to avoid a thundering herd on the first seat.

### 4. Oversell prevention

The database constraint is the source of truth — not an application check. An app-level
`if available > 0` is a race.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Ledger | Append-only double entry | Audit and correctness |
| Charge idempotency | Key stored with the charge | No double charge on retry |
| Seat allocation | Unique constraint + hold TTL | No oversell, clean expiry |
| High demand | Virtual queue | Bound concurrency |

## Failure modes

- **Retry double-charge** → idempotency key not atomic with the charge.
- **Webhook lost** → reconciliation catches it; the ledger is the truth.
- **Hold never expires** → seats locked forever; TTL sweeper.
- **Payment succeeds, booking fails** → refund/compensation saga.

## Grill

**1. How do you guarantee a payment is charged exactly once across retries?**
<details><summary>Answer</summary>
An idempotency key persisted atomically with the charge: the first request creates the charge and
stores the key+response in one transaction; retries with the same key return the stored response
without charging again. Downstream calls also carry the payment ID as their idempotency key.
</details>

**2. Design the seat-locking strategy and its failure modes.**
<details><summary>Answer</summary>
Insert a hold row with a unique `(event_id, seat_id)` constraint and a TTL. Failure modes: a hold
that never expires (TTL sweeper), a user who pays after expiry (re-check before confirm), and
contention on a hot seat (the constraint serialises, which is correct).
</details>

**3. How do you reconcile when a webhook is lost?**
<details><summary>Answer</summary>
A scheduled reconciliation job pulls the provider's settlement report and compares it to the
ledger; mismatches create alerts and repair tasks. Webhooks are an optimisation for latency; the
ledger plus reconciliation is the source of truth.
</details>

**4. 100k users for 10k seats. How do you avoid a meltdown?**
<details><summary>Answer</summary>
A virtual waiting room at the edge admits users at a controlled rate, per-user rate limits, and
database-level constraints for the actual allocation. The queue converts a thundering herd into a
steady stream; the constraint guarantees correctness.
</details>

**5. Payment succeeds but the booking transaction fails. What happens?**
<details><summary>Answer</summary>
A saga: the booking attempt fails, so you compensate by refunding the charge (idempotently). The
user sees "payment refunded, seat not booked." The system must never leave a charge with no
booking and no refund path.
</details>

**6. Why an immutable ledger instead of a balance column?**
<details><summary>Answer</summary>
Because a mutable balance can be corrupted by a bug or a lost update with no audit trail. An
append-only ledger lets you recompute balances, audit every change, and reconcile. You cache the
balance as a projection for reads.
</details>

**7. How do you handle refunds and partial refunds?**
<details><summary>Answer</summary>
Refunds are new ledger entries (not deletions), linked to the original charge, with their own
idempotency keys. Partial refunds debit the appropriate accounts. The original charge remains
visible; the net is the sum.
</details>

**8. A hold expires while the user is paying. What do you do?**
<details><summary>Answer</summary>
Re-check the hold at confirmation inside the transaction; if expired, either re-acquire (if the
seat is still free) or fail and refund. Never confirm without a valid hold — that is the oversell
path.
</details>

**9. "Why not just use a transaction across payment and booking?"**
<details><summary>Answer</summary>
Because they are different services, possibly different providers, and 2PC across them blocks and
has a coordinator SPOF. A saga with idempotent steps and compensation is the available,
recoverable design — with an explicit "pending" state.
</details>
