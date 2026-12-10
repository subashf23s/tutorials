# P3 · RAG v1

**Status:** Planned · **Sessions:** 15–20 · **Type:** Required

## Goal

Ship the retrieval half of the capstone: ingest a real corpus, chunk it with
structure, embed it, retrieve with hybrid search, rerank, answer with citations,
and stream the result through an API. Runs entirely on your machine.

## Why

RAG is the durable 70% of applied AI work. It exercises everything: async I/O,
schema validation, caching, ranking, and prompt construction. And unlike an agent
demo, it can be measured — which is what P4 depends on.

## Build

1. **Ingestion.** `ingest` CLI: PDF (`pymupdf`, layout-aware), Markdown, HTML.
   Extract text plus structure: title, section path, page number, source URL.
   Content-hash each document; skip unchanged on re-run. Store raw text on disk,
   not in the vector DB.
2. **Chunking.** Structure-aware first: split on headings/pages, then a token
   budget with overlap. Try three strategies (fixed 512 tokens, heading-boundary,
   heading + parent-document summary) and record chunk counts and average length.
   Pick with retrieval numbers, not vibes.
3. **Embeddings.** `bge-m3` through Ollama or FastEmbed. Batch, dedupe identical
   chunks, store the model name and dimension with the collection. Add an
   `embeddings version` guard so a model swap cannot silently mix dimensions.
4. **Hybrid search.** Qdrant: dense vector + sparse BM25 (or `bm25s` + manual
   fusion). Fuse with reciprocal rank fusion. Implement it yourself before using
   a helper — the fusion constant matters.
5. **Rerank.** Cross-encoder (`ms-marco-MiniLM-L-6-v2`) over the top 20, keep the
   top 5. Measure the lift over fused order. If there is no lift, report that.
6. **Answer + citations.** Prompt assembled from ranked chunks, answer must cite
   `[source:page]` markers. Post-validate: every citation must resolve to a chunk
   that was actually retrieved. Refuse when retrieval is weak — implement a
   confidence floor and test it on out-of-corpus questions.
7. **API.** FastAPI: `POST /search`, `POST /ask` (streaming SSE), `GET /health`,
   `GET /stats`. Pydantic request/response models. Rate-limit per IP. OpenAPI
   docs are the integration contract for P5's MCP server.
8. **Docker.** `docker compose up` brings Qdrant + app. Embedded Qdrant mode so CI
   needs no services.

## Deliverable

```
revision-radar/
  ingest/          # loaders, chunkers, dedupe, content hashing
  index/           # embed, upsert, collection versioning
  retrieve/        # dense, sparse, fusion, rerank
  answer/          # prompt build, generation, citation validation, refusal
  api/             # FastAPI app, SSE streaming, rate limit
  cli.py           # ingest | search | ask | stats
  docker-compose.yml
tests/             # chunker unit tests, fusion math, citation validator, e2e offline
```

## Done when

- [ ] `docker compose up` then `revision-radar ingest ./corpus` then `ask "..."` works
      on a clean clone.
- [ ] Re-running ingest is a no-op (content-hash proof in the log).
- [ ] Answers stream with resolvable citations; a fabricated citation is rejected
      by the validator and covered by a test.
- [ ] Out-of-corpus question refuses instead of hallucinating, and the test proves it.
- [ ] `recall@5` / `recall@10` baseline recorded for all three chunking strategies.
- [ ] Blog published.

## Numbers to record

| Metric | Why |
| --- | --- |
| `recall@5`, `recall@10`, MRR per chunking strategy | Picks the chunker; P4's baseline |
| rerank lift (nDCG before/after) | Justifies the extra model |
| ingest throughput, docs/min | Sizes the corpus for CI |
| p50/p95 `/ask` latency, warm and cold | The capstone's headline number |
| cost per query (local ≈ 0, note it anyway) | Baseline for the hosted comparison |

## Blog angle

"Chunking beat my prompt engineering." Show the three strategies, the recall table,
and the one case where heading-aware chunking *lost* — usually tables or
multi-page definitions.

## Kill criteria

Drop `pgvector` comparison, HTML ingestion, and incremental re-indexing if behind.
Do not drop the citation validator or the refusal test: those are the difference
between a demo and a service.

## Resources

See `../resources.md` → P3. Read the Anthropic contextual-retrieval post before
designing chunking.
