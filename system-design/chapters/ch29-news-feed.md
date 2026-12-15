# Ch 29 · Case study: news feed

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch23

## The prompt

"Design a social news feed: users follow others, see a ranked feed of recent posts, and
can like/comment. Scale to 500M DAU."

## Requirements

- 500M DAU, 10 feed loads/day → 5B reads/day.
- 200M posts/day; average 200 followers; celebrities up to 100M.
- Feed: 20 items per page, ranked, paginated.
- Freshness: new posts visible within seconds.

## The design

### 1. Estimate

- Reads: 5B/day ≈ 58k/s average, ~175k peak.
- Writes: 200M/day ≈ 2.3k/s, ~7k peak posts; fan-out multiplies by followers.
- Fan-out: 200M posts × 200 followers = 40B inbox writes/day ≈ 460k/s. That is the real
  load, and it is why the hybrid exists.

### 2. Fan-out

- **Push** for normal accounts: on post, append to each follower's inbox (Redis list or a
  wide-column store).
- **Pull** for celebrities: their posts are fetched at read time.
- **Threshold**: e.g. 10k followers, tuned by measuring write amplification vs merge cost.

### 3. Read path

```
feed request
  → inbox (precomputed post IDs, top N)
  → merge with pulled celebrity posts
  → hydrate (author, media, counts) — batched
  → rank top K
  → paginate with cursor
```

Hydration must be batched (multi-get), not N+1. Counts come from a cache.

### 4. Ranking

- Features: recency, author affinity, engagement rate, media presence.
- Precompute a score at write time (cheap) and rerank the top ~200 at read time.
- Keep a **ranking version** so pagination is stable within a session.

### 5. Storage

- Posts: wide-column or sharded Postgres by `post_id` (time-ordered IDs).
- Inbox: Redis lists (hot) with a durable backing store for cold users.
- Media: object storage + CDN.
- Counts: sharded counters, cached.

### 6. Pagination

Cursor = `(ranking_version, last_score, last_id)`. Never offset.

### 7. Caching

- Timeline cache per active user (TTL seconds).
- Profile and count caches shared.
- Warm the cache for users active in the last 24 h after a deploy.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Fan-out | Hybrid push/pull | Bounded write amplification |
| Ranking | Precompute candidates, rank top K on read | Freshness vs cost |
| Pagination | Cursor + ranking version | Stability |
| Hydration | Batched multi-get | Read amplification |

## Failure modes

- **Celebrity fan-out enabled by mistake** → write storm (see ch23).
- **Cold cache after deploy** → thundering herd on inbox store.
- **Duplicate posts** → duplicate inbox entries from retried fan-out.
- **Ranking drift** → feed reorders mid-scroll; fixed by ranking version.

## Grill

**1. Where is the hybrid threshold and why?**
<details><summary>Answer</summary>
Where write amplification stops being affordable — typically thousands to hundreds of thousands
of followers. Below it, pushing is cheaper than merging at read; above it, one post would
produce tens of millions of writes. Tune by measuring both costs.
</details>

**2. How do you rank without recomputing everything per read?**
<details><summary>Answer</summary>
Precompute candidates and a cheap score at write time, then run the expensive model only on the
top ~200 at read time. The feed is a funnel: cheap broad scoring, expensive narrow ranking.
</details>

**3. What breaks when a user follows 5,000 people?**
<details><summary>Answer</summary>
The pull path: merging 5,000 sources per read is too expensive. Cap the pull set, push for the
most active followees, or precompute a ranked candidate list. Bound the fan-in per request.
</details>

**4. A user sees a duplicate post. Diagnose.**
<details><summary>Answer</summary>
Duplicate inbox entries (non-idempotent fan-out retry), a merge of pushed and pulled copies of
the same post, or offset-style pagination drift. Fix: idempotent writes keyed by post ID, dedup
at merge, cursor pagination.
</details>

**5. Feed p99 is 800 ms. Where do you look?**
<details><summary>Answer</summary>
Read amplification: hydration N+1, an uncached count service, a slow ranking call, or a hot
inbox shard. Trace one slow request and look at the span breakdown; the tail is usually a
dependency, not the app.
</details>

**6. How do you make a new user's feed non-empty?**
<details><summary>Answer</summary>
Cold-start fallback: popular/trending content, suggested follows, and a curated onboarding feed.
The inbox is empty but the product must not be.
</details>

**7. The inbox store loses a shard. What do users see?**
<details><summary>Answer</summary>
Affected users get an empty or partial feed until the shard is restored. Mitigate with replicas,
and fall back to a pull-based feed for affected users — degraded but not empty.
</details>

**8. Why not rank chronologically? It's simpler.**
<details><summary>Answer</summary>
Because with hundreds of follows, chronological shows only the most recent few and buries the
rest; engagement drops. Ranking is a product requirement. Simpler systems can start
chronological with a recency boost and add ranking later.
</details>

**9. "Why not store the full feed (not just IDs) in the inbox?"**
<details><summary>Answer</summary>
Because it multiplies storage by followers and freezes post content at fan-out time (edits,
deletes, count changes would not propagate). Store IDs and hydrate at read — cheaper and
fresher.
</details>
