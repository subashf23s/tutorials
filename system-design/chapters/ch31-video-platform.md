# Ch 31 · Case study: video platform

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch06, ch08, ch13, ch25

## The prompt

"Design a video platform: users upload videos, others watch them with adaptive quality.
Include view counts and recommendations."

## Requirements

- 500 hours uploaded per minute.
- 1B daily viewers, 100M hours watched/day.
- Global, mobile + web, adaptive bitrate.
- View counts approximate is fine; exact is a distributed counter problem.

## The design

### 1. Estimate

- Upload: 500 h/min = 30k h/h. At ~5 GB per hour source → 150 TB/h ≈ 3.6 PB/day of raw
  upload. That is the dominant storage and compute cost.
- Renditions: 5–6 quality levels → 6× the source size.
- Watch: 100M hours/day ≈ 100k hours concurrently ≈ 100k × 5 Mbps ≈ 500 Tbps egress at
  peak — which is why CDNs exist.

### 2. Upload pipeline

```
client → pre-signed URL → object storage (raw)
  → event → transcoding DAG (per rendition/codec)
  → packaged segments (HLS/DASH) → object storage
  → manifest published → CDN
```

- Resumable/multipart upload directly to object storage (not through your app).
- Transcoding is a DAG: split into segments, transcode in parallel, package.
- Idempotent jobs keyed by `(video_id, rendition)` so retries are safe.

### 3. Transcoding capacity

- 500 h/min is a throughput problem: a queue of jobs, autoscaled workers, and a backlog
  SLO ("99% of uploads playable within 10 minutes").
- Spot instances for transcoding (fault-tolerant, 60–90% cheaper).
- Prioritise: small/new creators vs large backfills.

### 4. Playback

- **Adaptive bitrate**: player fetches a manifest with multiple renditions and switches by
  measured bandwidth.
- **CDN**: 95%+ hit ratio; origin shield to protect the origin; long TTL on segments
  (immutable).
- **Segments**: 2–10 s, so the player can switch quickly.

### 5. View counting

- Do not increment a single row per view.
- Emit view events → stream aggregator → per-video approximate counts (HyperLogLog for
  unique viewers, exact-ish counters for totals).
- Display lag of seconds is acceptable; billing or creator payouts need an exact,
  reconciled count.

### 6. Recommendations

- Separate system: candidate generation (popularity, co-watch, embeddings) → ranking.
- Precompute for large audiences; compute on read for the long tail.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Upload path | Pre-signed direct to storage | Avoids app as a data pipe |
| Transcoding | Queue + autoscaled spot workers | Throughput and cost |
| Delivery | CDN + HLS/DASH | Scale and adaptive quality |
| Views | Async approximate counting | Write volume |

## Failure modes

- **Transcoding backlog** → uploads not playable; SLO breach.
- **CDN miss storm** → origin overload; origin shield and TTLs prevent it.
- **Manifest not updated** → video 404s after processing; publish atomically.
- **Counter hotspot** → one viral video; shard the counter.

## Grill

**1. How do you transcode 500 h/min without a backlog?**
<details><summary>Answer</summary>
Bound the work per video (a fixed rendition ladder), parallelise per segment, run a queue with
autoscaled workers on spot, and set an SLO for queue latency. Prioritise new uploads over
backfills. The backlog is a throughput problem — measure hours queued, not jobs.
</details>

**2. How do you count views without a global counter?**
<details><summary>Answer</summary>
Emit view events to a stream; aggregate per video in a windowed job; store sharded counters and
sum on read. For unique viewers, HyperLogLog. Accept a few seconds of lag and a small error;
reconcile exactly only for payouts.
</details>

**3. Where does the CDN end and your origin begin?**
<details><summary>Answer</summary>
The CDN serves segments and manifests; the origin (object storage) serves misses. Origin shield
collapses concurrent misses into one. If the hit ratio is 95%+, the origin sees 5% of traffic —
still large at this scale, so the origin must be object storage, not servers.
</details>

**4. A video goes viral. What breaks first?**
<details><summary>Answer</summary>
CDN egress and the view counter. The CDN scales by design; the counter hotspot does not — shard
it or aggregate asynchronously. Also the recommendation system may over-promote it; add a
popularity cap.
</details>

**5. How do you make uploads resumable?**
<details><summary>Answer</summary>
Multipart upload with pre-signed part URLs; the client uploads parts, retries failures, and
completes the upload. The server never proxies the bytes. Store upload state keyed by upload ID.
</details>

**6. Design the manifest update after transcoding.**
<details><summary>Answer</summary>
Transcode segments, write them to a versioned prefix, then atomically publish the manifest (a
pointer/alias). The player fetches the manifest first, so it either sees the old complete
version or the new complete version — never a partial one.
</details>

**7. Why spot instances for transcoding?**
<details><summary>Answer</summary>
Because transcoding is batch, idempotent, and fault-tolerant: a lost instance just re-runs a
segment. Spot is 60–90% cheaper, and the queue absorbs interruptions. The requirement is
idempotent jobs and checkpointing.
</details>

**8. How do you support offline downloads?**
<details><summary>Answer</summary>
Client downloads encrypted segments with a time-limited license (DRM), stores them locally, and
plays with a local manifest. The server tracks license issuance for revocation and analytics.
</details>

**9. "Why not store one high-quality file and let the client downscale?"**
<details><summary>Answer</summary>
Because bandwidth and decoding cost dominate: sending 4K to a phone wastes egress and battery,
and the client cannot transcode efficiently. Renditions let each device fetch what it can play,
which is the entire point of adaptive bitrate.
</details>
