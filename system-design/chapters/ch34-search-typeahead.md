# Ch 34 · Case study: search and typeahead

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch17, ch25

## The prompt

"Design a web search engine: crawl the web, index it, serve ranked results, and provide
typeahead suggestions. Scale to 1B pages and 100k queries/s."

## Requirements

- 1B pages, recrawled on a days-to-weeks cycle.
- Query p99 < 200 ms; typeahead p99 < 50 ms.
- Freshness: important pages within hours.
- Relevance must be measurable.

## The design

### 1. Crawler

```
frontier (URLs to fetch) → fetcher (politeness, robots.txt) → parser
   → link extractor → dedup (canonical URL, content hash) → frontier
   → document store
```

- **Politeness**: per-host rate limits, `robots.txt`, backoff on errors.
- **Dedup**: canonical URLs and content hashes to avoid storing mirrors.
- **Freshness**: priority by change frequency and importance; re-crawl scheduling.
- **Distributed**: shard the frontier by host so one host is handled by one crawler.

### 2. Indexing

- Inverted index: term → postings (doc ID, positions, term frequency).
- Sharded by document; replicated for throughput and failover.
- **Index size**: ~20–30% of raw text after compression.
- Build offline in batches; publish via alias swap.

### 3. Serving

```
query → parse/normalise → candidate retrieval (shards in parallel)
      → merge → rank (BM25 + features) → rerank top K → results
```

- Each shard returns its local top N; the broker merges and ranks globally.
- Latency = slowest shard (scatter-gather), so shard count is bounded.

### 4. Ranking

- BM25 baseline.
- Features: link authority (PageRank-like), freshness, click feedback, query-document
  match, spam signals.
- Reranking model on the top ~100.
- **Evaluation**: offline nDCG on a labelled set, online CTR and satisfaction.

### 5. Typeahead

- Prefix index (trie/FST) of popular queries, top N completions per prefix.
- Personalisation blended with global popularity.
- Served from a dedicated in-memory tier — do not put a 50 ms budget on the main search
  cluster.
- Updated from query logs on a schedule (not real-time).

### 6. Freshness

- Important pages: high-priority crawl queue + incremental index updates.
- The rest: batch rebuilds.
- Accept that "the web" is always somewhat stale; state the freshness SLO.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Index sharding | By document, replicated | Parallel retrieval |
| Ranking | BM25 + features, rerank top K | Cost vs quality |
| Typeahead | Separate in-memory prefix index | 50 ms budget |
| Crawl scheduling | Priority by change rate | Freshness vs cost |

## Failure modes

- **Crawler trap** → infinite URLs; depth/URL-pattern limits.
- **Index shard down** → partial results; replicas + degraded mode.
- **Scatter-gather tail** → p99 of the slowest shard; hedge or cap shard count.
- **Typeahead staleness** → suggestions lag trends; acceptable, but monitor.

## Grill

**1. How do you keep the index fresh without recrawling everything?**
<details><summary>Answer</summary>
Priority crawl scheduling by change frequency and importance, plus incremental indexing: a
changed document is reindexed in place (or into a small delta index merged periodically). Full
recrawls are for cold/rare pages. State the freshness SLO per page class.
</details>

**2. Design typeahead with personalisation under 50 ms.**
<details><summary>Answer</summary>
A prefix index in memory returning top global completions per prefix, then a light per-user
rerank using a small cached history (recent queries, followed entities). Precompute per-prefix
lists; do not run the full search engine. 50 ms allows a single in-memory lookup plus a tiny
rerank.
</details>

**3. How do you shard an index and still rank globally?**
<details><summary>Answer</summary>
Each shard computes a local top N with the same scoring function; the broker merges the N×shards
candidates and applies the global reranker. The shard score must be comparable (same model), or
the merge is meaningless. Cap shards to bound scatter-gather tail latency.
</details>

**4. A crawler gets stuck on an infinite calendar site. What do you do?**
<details><summary>Answer</summary>
Detect via URL patterns, depth limits, and duplicate content hashes; apply per-host URL caps and
trap detection (many similar pages). The frontier must have a per-host budget and a crawl-delay
policy.
</details>

**5. The index shard holding 1% of documents is 10× slower. What happens?**
<details><summary>Answer</summary>
Every query touching it waits for it — p99 spikes globally. Mitigations: rebalance hot shards,
replicate them so the broker can hedge, and cap the per-shard timeout with partial results. The
tail of one shard becomes the tail of every query.
</details>

**6. How do you measure relevance?**
<details><summary>Answer</summary>
Offline: a labelled query set with nDCG/MRR, refreshed regularly. Online: CTR, dwell time,
query reformulation rate, and A/B tests with guardrails. Neither alone is sufficient — offline
is reproducible, online is real.
</details>

**7. How do you rank 1B pages in 200 ms?**
<details><summary>Answer</summary>
You do not rank all of them. Retrieval narrows to thousands via the inverted index, shards return
local top N, and the reranker scores ~100. The funnel (retrieve → rank → rerank) is what makes
the latency possible.
</details>

**8. Why separate the typeahead index from the search index?**
<details><summary>Answer</summary>
Because a 50 ms budget cannot tolerate the search cluster's scatter-gather and ranking work, and
typeahead has a different data shape (prefixes, popularity) and update cadence. Separate systems
let each be optimised for its latency target.
</details>

**9. "Why not use an off-the-shelf search engine and skip the crawler?"**
<details><summary>Answer</summary>
For a site search or a product catalogue, you should — the content is already yours. A web search
engine's hard part is the crawl, dedup, freshness, and ranking at web scale, which no off-the-shelf
engine provides. Match the tool to whether the corpus is given or discovered.
</details>
