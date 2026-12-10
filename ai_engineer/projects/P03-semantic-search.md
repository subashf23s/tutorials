# P03 · Semantic search

**Month:** 3 · **Stage:** A · **Build hours:** ~24 · **Prereqs:** P01, P02

## Goal

Ingest the chosen corpus, chunk it three different ways, embed it, and retrieve
relevant passages with a CLI. No generation yet. This month is purely about the
quality of what lands in the context window.

## Why

Retrieval quality sets the ceiling on answer quality. Every prompt tweak in month 4
will be polishing whatever month 3 hands it. Skipping the chunker bake-off is why
most docs chatbots answer with the wrong paragraph confidently.

## Build

1. **Crawl and store.** Respect `robots.txt` and the site's terms. Fetch pages, save
   raw HTML/Markdown under `data/raw/<hash>`, record source URL, title, section
   path, and fetch timestamp in a manifest. Content-hash everything; re-runs skip
   unchanged pages.
2. **Extract.** HTML → Markdown, keep heading structure, code blocks, tables (flag
   tables rather than mangling them). PDF path optional; the corpus is docs.
3. **Three chunkers.** (a) fixed 512-token windows with 10% overlap; (b) heading
   boundary with a max token budget; (c) heading boundary plus a one-line parent
   summary prepended to each chunk. Record chunk counts and length distributions.
4. **Embed.** `bge-m3` via Ollama or FastEmbed, batched. Store the model name and
   dimension with the collection. A version guard must fail loudly if the embedding
   model changes without a re-index.
5. **Index.** Qdrant, one collection per chunking strategy (`docs_fixed`,
   `docs_heading`, `docs_ctx`). Payload: source url, title, section, chunk index,
   text hash.
6. **Retrieve.** CLI `search "query" --strategy heading --k 10`. Print ranked
   results with scores and sources. Also dense-only and (from the same data) a
   naive lexical scan as a sanity baseline.
7. **Eyeball evaluation.** Write 30 questions with the passage you expect. Score
   top-10 manually. This is not the eval harness (month 5) — it is a smell test that
   stops you indexing garbage.

## Deliverable

```
support-copilot/
  src/support_copilot/ingest/
    crawl.py, extract.py, chunkers.py, manifest.py
  src/support_copilot/index/
    embed.py, qdrant_store.py, version_guard.py
  src/support_copilot/retrieve/
    dense.py, lexical.py
  cli.py                # crawl | chunk | embed | search | stats
  data/                 # gitignored: raw + manifest
  docs/corpus.md        # updated with real counts
  tests/
```

## Done when

- [ ] `support-copilot crawl && chunk && embed` runs end to end from a clean clone
      with documented env vars.
- [ ] Re-running crawl+embed on unchanged input does no work (hash proof in the log).
- [ ] All three strategies are queryable; `stats` reports docs, chunks, and index size.
- [ ] Embedding-version guard fails a test when the model name changes.
- [ ] 30-question eyeball sheet scored per strategy.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Pages, chunks, index size per strategy | Sizes months 4–6 |
| Eyeball hit rate @10 per strategy | First retrieval signal |
| Embed throughput, chunks/min on CPU | Time-boxes re-indexing |
| Query latency p50/p95, warm | Baseline for `/ask` |
| Tokens per chunk, distribution | Explains context assembly later |

## Demo + post

Post: **"Chunking is the whole game"** — the three strategies, the eyeball table, and
the one failure mode where heading chunking loses (tables, multi-page definitions).

Demo: same query across three strategies, side by side, ranked output visible.

## Cut lines

Drop PDF ingestion and the lexical baseline if behind. Do not drop the third chunker
or the version guard — month 5's comparison depends on the first, and silent mixing
of embedding spaces is a bug you will not find later.

## Resources

`../resources.md` → Month 3.
