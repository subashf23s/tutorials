# Ch 23 · Fan-out and feeds

> Part 5 · Building blocks · ~90 min · Prereq: ch06, ch10, ch13

## Why this matters

A feed is the canonical read-heavy system: users read far more than they write, and the
product wants the read to be instant. That forces a decision — do the work when someone
posts, or when someone reads? Almost every social product's architecture is a variation
on that answer, plus a special case for the celebrity.

## The model

### The core tension

| | Fan-out on write (push) | Fan-out on read (pull) |
|---|---|---|
| When work happens | On post | On read |
| Read latency | Low (precomputed) | High (merge N sources) |
| Write cost | × followers | 1 |
| Freshness | Immediate | Immediate (computed on read) |
| Celebrity | Catastrophic | Fine |
| Storage | Duplicated | Single copy |

### Push (fan-out on write)

On post, append the post ID to each follower's **inbox** list.

```
post(id=42) → for each follower f: LPUSH inbox:f 42
read(user)  → LRANGE inbox:user 0 19 → hydrate
```

- Read is O(20) — fast and predictable.
- Write is O(followers). Average 200 followers is fine; 100M is not.
- Storage is duplicated per follower (IDs only, so it is cheap).

### Pull (fan-out on read)

On read, fetch the recent posts of everyone you follow and merge.

- Write is O(1).
- Read is O(following) — and the merge must be ordered and paginated.
- A user following 5,000 people makes every read expensive.

### Hybrid (what real systems do)

- Push for normal users.
- Pull for high-follower accounts (celebrities).
- On read: merge the precomputed inbox with the recent posts of the pulled accounts.

The **threshold** is the design parameter: above N followers, switch to pull. Pick it by
measuring write amplification and read merge cost — typically thousands to hundreds of
thousands of followers, depending on the system.

### Ranking

- **Chronological** — simple, predictable, stale-feeling.
- **Ranked** — engagement model over candidate posts. Requires features (author
  affinity, recency, engagement) and is expensive per candidate.
- **Precompute vs on-read**: rank at write (fast, stale, can't personalise) or at read
  (fresh, expensive). Most systems precompute candidates and rank the top K on read.

### Pagination stability

A live feed changes between requests. Offset pagination duplicates and skips items.
Use a **cursor** that encodes the last item's sort key `(score, id)` and, ideally, a
snapshot or ranking version so the order is stable for the session.

### Read amplification

Each feed page may touch: inbox list, author profiles, media metadata, engagement
counts, ranking features. Cap it — batch the hydrations, cache profiles, and prefetch.

### Cold start

A new user follows nobody: the feed is empty. Fall back to popular/trending content,
suggested follows, or a curated onboarding feed.

### Notifications as a feed

Same fan-out problem, plus:

- **Dedup** — do not send the same notification twice.
- **Batching** — "3 people liked your post" instead of 3 notifications.
- **Preferences and quiet hours** — per-channel, per-user.
- **Delivery channels** — push, email, in-app, SMS, each with its own retry semantics.

## Numbers to hold

- 1 post × 1,000 followers = 1,000 writes.
- Celebrity 100M followers = 100M writes per post — impossible.
- Feed page = 20 items × merge from ~10 sources.
- Read QPS typically 10–100× write QPS.
- Cache hit target 90%+ for timelines.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Push vs pull | Fast reads, expensive writes | Cheap writes, expensive reads |
| Rank at write vs read | Fast, stale | Fresh, expensive |
| Precompute vs merge | Predictable latency | Fresher, more complex |
| Notify vs batch | Immediate | Less noise, delayed |

## Traps

- Push for everyone, including celebrities.
- Offset pagination on a live feed.
- Recomputing the whole feed on every read.
- Ignoring the new-user case.
- No dedup in notifications.
- Unbounded read amplification.

## Build

Implement a hybrid feed: push to an inbox list for normal users, pull + merge for
high-follower accounts. Load-test read latency for both paths, then lower the threshold
and watch write amplification rise.

---

## Grill bank

### Round 1 · Recall

**1. Push vs pull — state the cost model of each.**

<details><summary>Answer</summary>

Push: write cost is O(followers), read is O(page size). Pull: write is O(1), read is
O(following) plus a merge. Push optimises the read path (which dominates traffic) at the
cost of write amplification; pull does the reverse.
</details>

**2. What is the celebrity problem?**

<details><summary>Answer</summary>

An account with tens of millions of followers makes fan-out-on-write impossible: one post
becomes tens of millions of inbox writes. The fix is to exclude high-follower accounts
from push and merge their posts on read.
</details>

**3. Why is offset pagination broken on a live feed?**

<details><summary>Answer</summary>

Because new items shift the offsets: a user scrolling to page 2 sees duplicates (items
pushed down) or misses items (items removed). Cursor pagination on a stable sort key
avoids this.
</details>

**4. What does the hybrid threshold trade?**

<details><summary>Answer</summary>

Below the threshold, push gives fast reads at acceptable write cost. Above it, pull
avoids the write explosion at the cost of a read-time merge. Moving the threshold trades
write amplification against read latency.
</details>

**5. Why do notifications need dedup and batching?**

<details><summary>Answer</summary>

Because the same event can be produced twice (retries, multiple consumers) and because
many small events are noise. Dedup by event ID prevents duplicates; batching ("3 people
liked") reduces volume and improves the experience. Both are correctness and UX
requirements, not niceties.
</details>

### Round 2 · Apply

**6. Design a feed for 10M users with a 100M-follower celebrity. Where is the split?**

<details><summary>Answer</summary>

Push for accounts under a threshold (e.g. 10k followers), pull for above. On read, fetch
the user's inbox (pushed posts) and merge the recent posts of followed celebrities,
rank, and paginate. The threshold is tuned by measuring write amplification vs read
merge cost; the celebrity's posts are fetched once per reader, not fanned out.
</details>

**7. A user opens the app after 6 months. What does the feed show, and how do you compute it cheaply?**

<details><summary>Answer</summary>

Their inbox has 6 months of entries (or was trimmed). Show a ranked selection from the
inbox plus recent posts from followed accounts, not a strict chronological dump. Compute
by taking the top N by score from the inbox (a bounded scan or a precomputed ranked
list), then merge with pulled sources. Do not scan the entire inbox.
</details>

**8. Read QPS is 50× write QPS. Which side do you optimise?**

<details><summary>Answer</summary>

The read side — that is where the cost is. Push (precompute) makes reads O(page), and
caching timelines makes them cheaper still. The write side can afford to be more
expensive as long as it is bounded (which the celebrity threshold ensures).
</details>

**9. Design notification delivery with dedup, batching, and preferences.**

<details><summary>Answer</summary>

Event → notification service: dedup by `(user, event_id)`, batch within a window (e.g.
5 min) per type, check per-channel preferences and quiet hours, then enqueue per channel
with its own retry policy. Store delivery status for audit. In-app notifications are a
feed; push/email/SMS are external with independent failure modes.
</details>

**10. Your feed merge reads 5,000 followed accounts. How do you make it fast?**

<details><summary>Answer</summary>

Do not merge 5,000 sources per request. Options: cap the pull set to the most recent N
accounts by activity, precompute a per-user ranked candidate list, or push for the top
followed accounts and pull only the tail. The general principle: bound the fan-in per
request and move work to write time where possible.
</details>

### Round 3 · Break

**11. The celebrity posts and write fan-out was accidentally enabled for them. What happens?**

<details><summary>Answer</summary>

100M inbox writes are enqueued: the queue backs up, workers saturate, and every other
user's feed update is delayed behind it — a system-wide slowdown caused by one post.
Mitigations: the threshold check at write time (fail closed), a per-account fan-out cap,
priority queues, and the ability to drop/rewrite the fan-out job.
</details>

**12. Your timeline cache is cold after a deploy. What does the database see?**

<details><summary>Answer</summary>

A thundering herd: every feed request misses and hits the inbox store and hydration
sources simultaneously. Fixes: warm the cache for active users before cutover, single-
flight per user, serve stale during warm-up, and rate-limit cache population.
</details>

**13. A user reports seeing the same post twice in their feed. What caused it?**

<details><summary>Answer</summary>

Likely duplicate entries in the inbox (retried fan-out without idempotency), or a merge
that combined a pushed and pulled copy of the same post, or offset pagination drift.
Fix: idempotent inbox writes keyed by post ID, dedup at merge time, and cursor
pagination.
</details>

### Round 4 · Defend

**14. "Why not just rank everything on read? It's fresher."**

<details><summary>Answer</summary>

Because ranking every candidate for every read is expensive: a user with 5,000 followees
and a heavy model per candidate blows the latency budget. The practical design is
precompute candidates and rank a bounded top K on read — fresh enough, affordable
always.
</details>

**15. "Why not push for everyone? Storage is cheap."**

<details><summary>Answer</summary>

The cost is not storage, it is write amplification and tail latency: one celebrity post
becomes tens of millions of writes that delay everyone else. The threshold exists to keep
the write path bounded, not to save disk.
</details>
