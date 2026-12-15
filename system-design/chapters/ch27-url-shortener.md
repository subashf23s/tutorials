# Ch 27 · Case study: URL shortener

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch01–ch10

## The prompt

"Design a URL shortener: users submit a long URL, get a short link, and anyone who
clicks it is redirected. Include click analytics."

## Requirements (state your assumptions)

- 100M new links/day, 100:1 read/write.
- 7-character codes, custom aliases optional.
- Links may expire.
- Redirect latency p99 < 50 ms globally.
- Analytics can be minutes-delayed.

## The design

### 1. Estimate

- 100M/day ÷ 86,400 ≈ 1,160 writes/s average, ~3,500 peak.
- 100:1 → ~116k reads/s average, ~350k peak.
- 500 B/record → 50 GB/day → ~18 TB/year raw, ~55 TB with 3 replicas.

### 2. API

```
POST /links            {url, custom_alias?, ttl?} → {code, short_url}
GET  /{code}           → 301/302 redirect
DELETE /links/{code}
GET  /links/{code}/stats
```

### 3. ID / code generation

Three options:

| Option | How | Trade |
|---|---|---|
| Counter + base62 | Sequential, short | Guessable, enumerable |
| Hash(url) truncated | Deterministic, dedup | Collisions, hot spots |
| Snowflake + base62 | Sortable, no coordination | Longer or shuffled |

Use a **counter-based base62 with a reversible obfuscation** (or random codes with a
collision check) so codes are short and not enumerable. 7 chars of base62 = 3.5T
combinations — enough for decades at this rate.

### 4. Storage

- KV store: `code → {url, owner, created_at, expires_at}`.
- Sharded by `hash(code)`; hot links replicate to cache.
- Analytics in a separate write path (see below).

### 5. Read path

```
client → CDN/edge → app → Redis (code → url) → KV store on miss
```

- Cache the hot 10% (links follow a heavy tail).
- Redirect with **302** if you need analytics per click; **301** if you want browsers to
  cache permanently (you lose click data).
- Negative-cache 404s to stop enumeration scans.

### 6. Analytics

Do not write a row per click into the primary. Emit an event → Kafka → stream aggregator
→ per-code counters (and per-referrer/geo). Approximate counters are fine.

### 7. Expiry

TTL on the KV record plus a background sweeper. Do not scan the whole keyspace; use a
time-bucketed index or rely on native TTL.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Code scheme | Base62 counter + obfuscation | Short, no collisions, not enumerable |
| Redirect code | 302 | Preserves click analytics |
| Cache | Redis + CDN for hot links | 100:1 read ratio |
| Analytics | Async event pipeline | Avoids write amplification |

## Failure modes

- **Hot link**: one code gets 1M clicks/s for an hour — replicate it in-process.
- **Cache cold**: a deploy flushes Redis → thundering herd on the KV store.
- **Enumeration**: sequential codes let attackers scrape links — obfuscate.
- **Expired link leak**: TTL at the store but not in the cache → serve a dead link.

## Grill

**1. 301 vs 302 for a shortener with analytics?**
<details><summary>Answer</summary>
302. A 301 is cached by the browser, so subsequent clicks never reach you and you lose
analytics. 301 is only right when you want to minimise traffic and do not need per-click
data.
</details>

**2. How do you handle a custom alias race?**
<details><summary>Answer</summary>
A unique constraint on the code, insert-if-absent, and return 409 on conflict. Do it
atomically in the store, not with a read-then-write check.
</details>

**3. 7 base62 characters — is that enough?**
<details><summary>Answer</summary>
62⁷ ≈ 3.5 trillion. At 100M/day that is ~96 years of unique codes. Yes, unless codes are
random and you need collision headroom; with a counter there are no collisions.
</details>

**4. Your cache hit rate is 60%. What happens at 350k peak reads/s?**
<details><summary>Answer</summary>
140k reads/s hit the KV store, which is ~40× what a single node can serve. You would need
a large sharded fleet or a higher hit rate. Fix the cache (warmer TTLs, larger working set)
before scaling the store.
</details>

**5. How do you expire 10B links?**
<details><summary>Answer</summary>
Native TTL where available; otherwise a time-bucketed index (expiry timestamp → codes) with
a sweeper that processes due buckets. Never full-scan.
</details>

**6. A single link goes viral. Design for it.**
<details><summary>Answer</summary>
Cache the redirect in-process on every app node (it is read-only), put it on the CDN, and
ensure the counter update is async so clicks do not block the redirect. The read path must
not touch a shared store per request.
</details>

**7. The KV store loses a shard. What do users see?**
<details><summary>Answer</summary>
Links on that shard 404 or 500 until restored — a partial outage. Mitigate with replicas and
failover, and negative-cache only definitive 404s so a transient failure is not cached as
"gone."
</details>

**8. Why not store the URL in the code itself (compression)?**
<details><summary>Answer</summary>
It works for short URLs but produces long codes, leaks the destination, and cannot be
revoked or expired. A store gives you revocation, analytics, custom aliases, and a fixed
code length.
</details>

**9. "Why not just use a database sequence for codes?"**
<details><summary>Answer</summary>
Because a single sequence is a write bottleneck and a SPOF at 3,500 writes/s across regions,
and sequential codes are enumerable. Range allocation (each node takes a block) or Snowflake
removes both problems.
</details>
