# Ch 17 · Search and recommendation infrastructure

> Part 3 · Interfaces · ~90 min · Prereq: ch07, ch13

## Why this matters

Search looks like a database query and is not. It is a separate system with its own
index, its own consistency model, and its own evaluation loop. Teams routinely try to
serve search from their primary database, then discover that `LIKE '%term%'` is a full
scan and that relevance is a product problem, not a `WHERE` clause.

Recommendations add a second layer: candidate generation at scale, ranking, and the
humility to measure instead of guess.

## The model

### Inverted index

```
term      → postings [doc_id, positions...]
"database" → [1, 7, 42]
"design"   → [1, 42, 99]
```

- Built at index time from the analysis pipeline.
- Query = intersect/union postings, then score.
- Positions enable phrase queries; term frequency enables scoring.

### Analysis pipeline

1. **Tokenise** — split on language-appropriate boundaries.
2. **Normalise** — lowercase, Unicode fold, strip diacritics.
3. **Stem** — `running` → `run` (language-specific).
4. **Synonyms** — expand at index or query time.
5. **n-grams** — for partial matching and CJK.

**The classic bug:** index and query analyzers differ, so a term indexed as `running`
never matches a query for `run`. Analyzers must be versioned and changed with a reindex.

### Ranking

- **TF-IDF**: term frequency × inverse document frequency.
- **BM25**: saturating term frequency + length normalisation. The default.
- **Field boosts**: title > body.
- **Recency / popularity / personalisation**: multiply or add to the score.
- **Learning to rank**: a model over features; powerful, needs training data and an
  eval loop.

### Query types

Boolean (`AND`/`OR`/`NOT`), phrase, prefix, fuzzy (edit distance), faceted
(aggregations), geo, and vector.

### Elasticsearch specifics

- **Mappings** define types and analyzers — changing them needs a reindex.
- **Shards** split the index; **replicas** add read throughput and failover.
- **Refresh interval** (default 1 s) controls how soon a write is searchable — this is
  what "near real-time" means.
- **Aliases** let you swap indexes atomically for zero-downtime reindexing.
- **Deep pagination** (`from`/`size`) is expensive; use `search_after` with a sort key.

### Indexing pipeline

```
source of truth → CDC/events → indexer → index
```

Never make the search index the source of truth. Reindex into a new index, backfill,
verify, then swap the alias.

### Autocomplete

- **Trie / FST** for prefix lookup; compact and fast.
- **Popularity ranking** — suggest what people actually click, not what is alphabetically
  first.
- **Latency budget < 50 ms** — often served from a dedicated in-memory index, not the
  main search cluster.
- **Personalisation** — blend global popularity with the user's history.

### Candidate generation → ranking → reranking

The universal shape of search and recsys:

1. **Candidate generation** — cheap, high recall (inverted index, ANN, popularity).
2. **Ranking** — a model scores candidates (BM25, GBDT, neural).
3. **Reranking** — expensive model on the top K (cross-encoder, business rules).

The cost is dominated by step 3, so K is small (100–1,000).

### Embeddings and ANN

- Embed documents and queries into vectors; similarity = cosine/dot product.
- **HNSW**: graph-based, fast, high recall, memory-heavy.
- **IVF**: cluster then search nearby cells, cheaper, lower recall.
- **PQ**: quantise vectors, big memory savings, recall loss.
- **Hybrid search**: BM25 + vectors + fusion (RRF). Usually beats either alone.

### Evaluation

- **Offline**: nDCG, MRR, recall@k on a labelled set.
- **Online**: CTR, conversion, dwell time, zero-result rate.
- **The gap**: offline wins do not always ship — the labelled set is not the user.

## Numbers to hold

- ES refresh 1 s → index lag.
- Query p99 target < 200 ms (search), < 50 ms (typeahead).
- Shard size 10–50 GB is the usual guidance.
- HNSW recall 95%+ at 1–10 ms for millions of vectors.
- Rerank K = 100–1,000.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Relevance vs latency | Rich ranking | Fast, shallow |
| Freshness vs cost | Short refresh | Longer refresh, cheaper |
| Dense vs sparse | Semantic recall | Exact terms, explainable |
| Precompute vs on-read | Fast, stale | Fresh, expensive |

## Traps

- Using the search engine as the source of truth.
- Reindexing in place with no alias.
- Analyzer mismatch between index and query.
- Tuning relevance on your own queries.
- ANN without measuring recall.
- Unbounded facet cardinality.

## Build

Index 100k documents into Elasticsearch with a custom analyzer. Implement BM25 search
plus prefix typeahead. Add an HNSW vector index and compare recall@10 and latency
against BM25. Then swap the alias during a reindex and prove zero downtime.

---

## Grill bank

### Round 1 · Recall

**1. Why can't you `LIKE '%term%'` on Postgres?**

<details><summary>Answer</summary>

A leading wildcard prevents index use, so the query scans every row and matches in the
application — O(n) per query. At millions of rows it is unusable. The fix is an inverted
index (search engine) or a trigram/full-text index for simpler cases.
</details>

**2. What is the inverted index, in one sentence?**

<details><summary>Answer</summary>

A mapping from each term to the list of documents (and positions) containing it, so a
query becomes a lookup plus a merge of postings instead of a scan of documents.
</details>

**3. What does the refresh interval control?**

<details><summary>Answer</summary>

How long after a write a document becomes visible to search — the "near real-time"
delay. Default ~1 s. Shorter means fresher results but more indexing overhead; longer is
cheaper but staler.
</details>

**4. BM25 vs embeddings — when does hybrid beat both?**

<details><summary>Answer</summary>

Hybrid wins when queries mix exact terms (product codes, names) and semantic intent
("cheap laptop for travel"). BM25 handles exact matches and rare terms well; embeddings
handle paraphrase and synonyms. Fusing them covers both failure modes, at the cost of
two indexes and a fusion step.
</details>

**5. What is the candidate → rank → rerank pipeline, and why three stages?**

<details><summary>Answer</summary>

Generate a large candidate set cheaply (index lookup, ANN, popularity), score them with
a moderate model, then apply an expensive model to the top K. Three stages because the
expensive model cannot run on millions of items within the latency budget; each stage
trades recall for cost.
</details>

### Round 2 · Apply

**6. Design typeahead for 10M queries/day with a 50 ms p99.**

<details><summary>Answer</summary>

A dedicated in-memory prefix index (trie/FST) per shard, holding the top N completions
per prefix by popularity, refreshed from query logs periodically. Query: prefix lookup →
merge top candidates → apply light personalisation/recency. 10M/day ≈ 116 QPS average,
~350 peak — easily served by a few nodes. Keep it off the main search cluster so a heavy
search query cannot blow the typeahead budget.
</details>

**7. You need fresh results within 5 seconds of a document change. Design the pipeline.**

<details><summary>Answer</summary>

CDC from the source DB → an indexer service → bulk index into Elasticsearch with a
refresh interval of ~1–5 s (or explicit refresh on write for critical docs). Accept a
small window; for truly instant needs, serve the changed doc from the primary on read
(read-through overlay). The trade is indexing cost vs freshness.
</details>

**8. Reindex 500 GB with zero downtime and no relevance regression.**

<details><summary>Answer</summary>

Create a new index with the new mapping/analyzer, backfill from the source (or replay
CDC) in parallel, run the same query set against both indexes and compare nDCG/recall,
then atomically swap the alias. Keep the old index for rollback. The critical piece is
the comparison set — without it you are guessing.
</details>

**9. Offline nDCG improved 10% but CTR dropped. What happened?**

<details><summary>Answer</summary>

The labelled set does not represent real traffic: it may over-represent head queries, or
the new ranking surfaces results that are "relevant" by labels but less clickable
(stale, low-quality, or mismatched intent). It could also be a position bias in the
labels. The fix is online experimentation with guardrail metrics, and reweighting the
offline set.
</details>

**10. Design faceted search over 50M products with 200 brands and 10k categories.**

<details><summary>Answer</summary>

Use the search engine's aggregation framework: each facet is a terms aggregation over a
keyword field with a bounded size, computed on the filtered result set. Avoid
high-cardinality fields as facets (10k categories is fine with a limit; unbounded SKUs is
not). Cache facet counts per (query, filter) for hot queries.
</details>

### Round 3 · Break

**11. The search index falls 30 minutes behind. What do users see, and how do you recover?**

<details><summary>Answer</summary>

New and updated documents are missing from results — "I just posted it and it's not
there." Recovery: find the bottleneck (indexer throughput, ES rejection, CDC lag), scale
or throttle, and let it catch up. Meanwhile, overlay recent writes from the primary for
detail pages, and show a "results may be delayed" note if freshness is user-visible.
</details>

**12. You change the analyzer and search results go to zero for some queries. Why?**

<details><summary>Answer</summary>

The index was built with the old analyzer, so terms are stored differently than the new
query analyzer expects (e.g. stemmed vs unstemmed, different tokenisation). Analyzers
must be changed with a full reindex into a new index and an alias swap — never in place.
</details>

**13. An ANN index returns 70% recall in production but 95% in your benchmark. What did you miss?**

<details><summary>Answer</summary>

The benchmark probably used a distribution unlike production: fewer vectors, different
query types, no metadata filters, or a different distance metric. Filters interact badly
with ANN (post-filtering loses recall). Measure recall on real queries, tune `ef`/
`nprobe`, and consider filtered ANN or hybrid retrieval.
</details>

### Round 4 · Defend

**14. "Why not just use Postgres full-text search and avoid another system?"**

<details><summary>Answer</summary>

For moderate scale and simple relevance, you should — it is one less system. It stops
working when you need large-scale faceting, sophisticated ranking, fuzzy/prefix matching
at low latency, or hybrid vector search. The decision point is query complexity and
volume, not fashion.
</details>

**15. "Our search engine can store the documents, so why keep a separate database?"**

<details><summary>Answer</summary>

Because a search index is not a transactional system of record: it has no multi-document
transactions, weaker durability semantics, and a schema that is optimized for retrieval
rather than integrity. Making it the source of truth means every reindex is a data-loss
risk. Keep the database authoritative and treat the index as derived.
</details>
