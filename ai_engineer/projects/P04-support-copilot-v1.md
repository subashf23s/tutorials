# P04 · Support Copilot v1

**Month:** 4 · **Stage:** B · **Build hours:** ~24 · **Prereqs:** P02, P03

## Goal

Turn the index into a service that answers support questions with citations, refuses
when it should, and streams over HTTP. This is the first version a stranger can use.

## Why

Retrieval plus generation plus citation validation plus a refusal policy is the core
loop of every LLM product role. It also exposes the three things interviews probe:
grounding, failure behaviour, and cost per answer.

## Build

1. **Hybrid retrieval.** Dense (Qdrant) + sparse BM25 (`bm25s` or Qdrant sparse
   vectors). Fuse with reciprocal rank fusion; implement RRF yourself before using a
   helper, and record the `k` constant you chose. Compare against dense-only on the
   30-question sheet from P03.
2. **Rerank.** Cross-encoder `ms-marco-MiniLM-L-6-v2` over the top 20, keep top 5.
   Measure ordering change. If there is no lift, say so in the post.
3. **Context assembly.** Token-budgeted prompt with numbered sources, section
   titles, and the question. Deduplicate overlapping chunks. Never exceed the model's
   window; truncate oldest-lowest-ranked first and log when it happens.
4. **Cited answers.** Output schema: `answer`, `citations[]`, `confidence`,
   `refused: bool`. Validate every citation resolves to a retrieved chunk id. A
   fabricated citation is a hard error, not a warning.
5. **Refusal policy.** Refuse when (a) top score below a floor, (b) no citation
   survives validation, (c) the question is out of corpus. Refusal message must be
   useful: say what was searched and suggest a human handoff. Tune the floor on the
   30-question sheet; record the false-refusal rate.
6. **API.** FastAPI: `POST /search`, `POST /ask` (SSE), `GET /health`, `GET /stats`.
   Pydantic models shared with the client. Simple per-IP rate limit. OpenAPI is the
   integration contract for the MCP server in month 8.
7. **Tests.** Citation validator, refusal paths, SSE framing, and an end-to-end test
   against a 20-document fixture with Qdrant in embedded mode. Offline.

## Deliverable

```
support-copilot/src/support_copilot/
  retrieve/hybrid.py, rerank.py
  answer/prompt.py, generate.py, citations.py, refusal.py
  api/app.py, api/schemas.py, api/sse.py
tests/api/, tests/answer/
```

## Done when

- [ ] `uvicorn` serves a cited answer to a real corpus question, streaming.
- [ ] A fabricated citation is rejected, with a test proving it.
- [ ] Out-of-corpus question refuses with a helpful message, with a test.
- [ ] `docker compose up` brings Qdrant + app; ingest documented.
- [ ] Hybrid vs dense-only comparison recorded on the same 30 questions.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Dense vs hybrid vs hybrid+rerank hit rate @5/@10 | Justifies each component |
| Citation validity rate | Should be 100%; if not, fix the validator |
| Refusal rate on in-corpus vs out-of-corpus questions | The false-refusal tradeoff |
| p50/p95 `/ask` warm and cold | First headline latency numbers |
| Cost per answer, local and hosted path | The economics argument |

## Demo + post

Post: **"Building a support copilot that says I don't know"** — the refusal policy,
the false-refusal table, and the citation validator. Most candidates demo confidence;
you demo restraint.

Demo: ask a real question, show citations resolving; ask an out-of-corpus question,
show the refusal; show the fabricated-citation rejection.

## Cut lines

Drop reranking (keep dense+sparse fusion), drop per-IP rate limiting. Never drop
citation validation or the refusal tests.

## Resources

`../resources.md` → Month 4–5.
