# Ch 14 · API design

> Part 3 · Interfaces · ~90 min · Prereq: ch01

## Why this matters

An API is a contract you cannot easily change. Every endpoint you ship is a promise to
clients you do not control — mobile apps that update slowly, partners who built on
your quirks, internal services that will outlive your team. Most API pain is designed
in on day one and paid for over years.

The skill is not knowing REST verbs. It is designing for retries, evolution, and
hostile clients.

## The model

### Resource modelling

- Nouns, not verbs: `/orders/42`, not `/getOrder?id=42`.
- Identifiers are opaque to clients; never expose database keys.
- Hierarchy where ownership is real (`/users/42/orders`), flat where it is not.
- Actions that do not fit CRUD: `POST /orders/42/cancel` is fine — a state
  transition is a resource.

### Status codes and error contracts

| Code | Meaning | Retryable? |
|---|---|---|
| 200 / 201 / 204 | Success | — |
| 400 | Bad request | No |
| 401 / 403 | Unauthenticated / forbidden | No |
| 404 | Not found | No |
| 409 | Conflict (version, state) | Maybe, after refresh |
| 422 | Semantically invalid | No |
| 429 | Rate limited | Yes, after `Retry-After` |
| 500 | Server error | Maybe |
| 503 | Unavailable | Yes, with backoff |

Return a machine-readable error body (`problem+json`): `type`, `title`, `detail`,
`code`, `trace_id`, `retry_after`.

### Pagination

| | Offset | Cursor (keyset) |
|---|---|---|
| Query | `?offset=100&limit=20` | `?after=<opaque>` |
| Cost | O(offset) | O(log n) with an index |
| Stability | Drifts as data changes | Stable |
| Jump to page | Yes | No |
| Use | Admin tables | Feeds, large datasets |

Cursor pagination encodes the last key (`(created_at, id)`) and queries
`WHERE (created_at, id) < (...) ORDER BY ... LIMIT n`.

### Versioning

- **URL** (`/v1/`): explicit, easy to route, ugly.
- **Header** (`Accept: application/vnd.x.v2+json`): clean, harder to test.
- **Additive only**: new optional fields, new endpoints. Never change a field's type or
  meaning.
- Deprecation: announce, measure usage, sunset date, then remove.

### Idempotency

`POST` with `Idempotency-Key: <uuid>`:

```
1. Look up key in the idempotency store
2. If found: return the stored response (same status, same body)
3. If not: execute, store the response with the key, TTL 24h
```

Edge cases that matter:

- Same key, **different body** → return `409` (or the original response — decide and
  document).
- Concurrent requests with the same key → lock or return `409` while in flight.
- Store must survive a crash, or the retry double-executes.

### gRPC, GraphQL, webhooks

- **gRPC**: protobuf, HTTP/2 streams, deadlines, typed errors. Best internal.
- **GraphQL**: client-shaped queries; needs depth/complexity limits, persisted queries,
  and DataLoader to avoid N+1. Best for varied clients over one graph.
- **Webhooks**: sign payloads (HMAC), retry with exponential backoff, include an event
  ID for dedup, and document that ordering is not guaranteed.

### Gateways and BFF

A gateway centralises auth, rate limiting, and routing. The trap: it accumulates
business logic until it is a monolith with a different name. Keep it to cross-cutting
concerns; put aggregation in a BFF owned by the client team.

## Numbers to hold

- Cursor pagination is O(log n) with an index; offset is O(offset).
- Idempotency key TTL: 24 h typical.
- Webhook retries: 5–10 attempts over 24 h with backoff.
- gRPC payloads ~30–50% smaller than JSON.
- Rate limit headers: `X-RateLimit-Limit/Remaining/Reset`, `Retry-After`.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| REST vs gRPC | Universal, cacheable | Fast, typed, internal |
| Offset vs cursor | Simple, jump-to-page | Stable, efficient |
| Chatty vs aggregate | Simple server | Fast client, coupled |
| Gateway vs BFF | Central control | Client-specific aggregation |

## Traps

- Breaking changes in a minor version.
- Non-idempotent POST with client retries.
- Offset pagination on a live feed.
- GraphQL without depth limits.
- Webhooks without signature verification.
- Error responses leaking stack traces or SQL.
- Returning database IDs as public identifiers.

## Build

Write an OpenAPI spec for one service: cursor pagination, idempotency keys, and a
`problem+json` error contract. Then implement the idempotency middleware and prove a
retried POST does not double-create.

---

## Grill bank

### Round 1 · Recall

**1. Design the API for a "like" action and make it idempotent.**

<details><summary>Answer</summary>

`PUT /posts/{id}/like/{user_id}` (idempotent by nature — like is a set membership), or
`POST /posts/{id}/likes` with an idempotency key. The PUT form is cleaner: repeating it
is a no-op. Return `204` on success, `404` if the post is gone. Store likes in a table
with a unique `(post_id, user_id)` constraint so the database enforces idempotency.
</details>

**2. Offset vs cursor pagination for an infinite feed — which and why?**

<details><summary>Answer</summary>

Cursor. Offset is O(offset) in the database, drifts when items are inserted (you see
duplicates or skip items), and gets slower as the user scrolls. A cursor encodes the
last `(created_at, id)` and gives stable, O(log n) pages. The cost is no jump-to-page,
which a feed does not need.
</details>

**3. Client retries a POST with the same idempotency key but a different body. What do you return?**

<details><summary>Answer</summary>

`409 Conflict` with a clear error, because the key is bound to a request fingerprint.
Returning the original response would silently apply the wrong operation; executing
again would duplicate. The contract must say: a key identifies one request, and a
different body is a client bug.
</details>

**4. When is GraphQL the wrong choice for a public API?**

<details><summary>Answer</summary>

When you need HTTP caching (GraphQL POSTs bypass CDN caches), when clients are simple
and a few REST endpoints suffice, or when you cannot enforce query cost limits and
depth limits — a public GraphQL endpoint without them is a DoS vector. It is also a poor
fit for binary/streaming workloads.
</details>

**5. What must a webhook receiver do to be correct?**

<details><summary>Answer</summary>

Verify the HMAC signature, deduplicate by event ID (delivery is at-least-once),
respond 2xx quickly and process asynchronously, tolerate out-of-order delivery, and
handle replays after downtime. The sender must retry with backoff and expose delivery
logs.
</details>

### Round 2 · Apply

**6. How do you version an API without forking the codebase?**

<details><summary>Answer</summary>

Keep one implementation with a version-aware serialisation layer: internal models are
canonical, and each version maps to/from them. Additive changes go to all versions;
breaking changes get a new mapping. Deprecate by measuring usage per version and
sunsetting. Forking the codebase is the failure mode — it doubles maintenance forever.
</details>

**7. Design pagination for a "top posts by score" list that changes constantly.**

<details><summary>Answer</summary>

Cursor on `(score, id)` — stable ordering, no duplicates. But scores change, so a
"page 2" cursor may point to an item whose score moved. Either freeze the ranking for
the session (snapshot ID) or accept slight reordering. For leaderboards, return a
snapshot with a version so the client can detect staleness.
</details>

**8. A partner calls your API 10× per second with retries on timeout. How do you protect yourself?**

<details><summary>Answer</summary>

Per-key rate limits (ch15), idempotency keys so retries are cheap, `429` with
`Retry-After`, and a circuit breaker per partner so their retry storm does not consume
shared capacity. Also: make the timeout contract explicit — most retry storms come from
a client timeout shorter than your p99.
</details>

**9. Design the error contract for a payments API.**

<details><summary>Answer</summary>

Stable machine codes (`card_declined`, `insufficient_funds`, `idempotency_conflict`),
a human message, a `retryable` boolean, a `trace_id`, and never leak card data or
internal identifiers. Decline reasons must be specific enough for the client to act but
not so specific they enable fraud probing. Version the codes; never repurpose one.
</details>

**10. You need to add a required field to a request. How do you ship it?**

<details><summary>Answer</summary>

You do not — you add it as optional with a default, migrate clients, monitor usage of
the default, then make it required in a new major version. Making a field required in
place breaks every existing client at once, which is exactly the outage versioning
exists to prevent.
</details>

### Round 3 · Break

**11. Your idempotency store is down. What happens to payments?**

<details><summary>Answer</summary>

You must fail closed: reject the request rather than risk a double charge. That is an
outage, but a controlled one. The alternative — proceeding without idempotency — risks
charging twice, which is worse and harder to reverse. Design the store for high
availability (replicated) precisely because failing closed is expensive.
</details>

**12. A client sends `Idempotency-Key` on a GET. What do you do?**

<details><summary>Answer</summary>

Ignore it (GET is already idempotent) or reject it as invalid. Do not store it — you
would grow the idempotency store with every read. The header is meaningful only for
non-idempotent operations.
</details>

**13. You change a response field from `int` to `string`. What breaks, and how do you avoid it?**

<details><summary>Answer</summary>

Every typed client breaks at deserialisation — often at runtime, in production, with no
warning. Avoid it by adding a new field with the new type, populating both during a
transition, and deprecating the old one. Type changes are breaking changes, full stop.
</details>

### Round 4 · Defend

**14. "Why not just return 200 with an error body? It's simpler for clients."**

<details><summary>Answer</summary>

Because HTTP status codes are the one part of the contract every intermediary
understands: caches, proxies, retry libraries, monitoring, and load balancers all act
on them. A 200 with an error body is invisible to all of them — you lose automatic
retry, error-rate metrics, and cache correctness. Use the status code; put detail in
the body.
</details>

**15. "Cursor pagination is more complex — why not just use offset?"**

<details><summary>Answer</summary>

Because offset is a correctness bug on a live dataset: inserts and deletes shift rows,
so users see duplicates and miss items, and the query cost grows linearly with depth.
Cursor pagination is a small amount of implementation work for stable, efficient
paging. Offset is fine for static admin tables, not for feeds.
</details>
