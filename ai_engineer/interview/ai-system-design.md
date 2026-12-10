# AI system design

Twelve prompts. One every two weeks, written, 45 minutes, timed. Score yourself
against the rubric after, never during.

The rubric is deliberately about judgement, not vocabulary. A candidate who says
"I would measure it" beats one who names three vector databases.

## The answer shape (use every time)

1. **Requirements** (5 min) — users, traffic, latency budget, cost ceiling, quality
   bar, what "wrong answer" costs.
2. **Data** (5 min) — sources, freshness, licensing, PII, chunk/record shape.
3. **Retrieval or context strategy** (10 min) — dense/sparse/hybrid, chunking,
   filtering, reranking, context assembly.
4. **Model and prompting** (5 min) — model tier, structured output, refusal policy.
5. **Evaluation** (10 min) — golden set, metrics, judge, offline vs online, how a
   regression is caught.
6. **Failure modes** (5 min) — retrieval miss, hallucination, injection, rate limit,
   cost spike, stale index.
7. **Rollout** (5 min) — shadow mode, canary, feedback loop, kill switch.

## Rubric (score each 0–2, out of 14)

| Dimension | 0 | 2 |
| --- | --- | --- |
| Requirements | Jumps to architecture | States traffic, latency, cost, and the cost of a wrong answer |
| Data | "Documents" | Names sources, freshness, licensing, PII handling |
| Retrieval | "Use a vector DB" | Chooses dense/sparse/hybrid with a reason and a chunking plan |
| Evaluation | "We'd test it" | Golden set, metrics, judge, threshold, CI gate |
| Failure modes | Ignores | Enumerates and mitigates at least four |
| Cost | Ignores | Per-request and per-month estimate with a cap |
| Communication | Rambling | Structured, written, skimmable in five minutes |

## The twelve prompts

| # | Prompt | Extra constraint |
| --- | --- | --- |
| 1 | Design a support copilot over 20k public docs pages | Must refuse when unsure |
| 2 | Design the eval pipeline for the above | Judge must be calibrated |
| 3 | Design retrieval for a corpus that changes hourly | Incremental ingest |
| 4 | Design multi-tenant RAG for 50 SaaS customers | Isolation and cost per tenant |
| 5 | Design an agent that files tickets and edits records | Approvals and audit trail |
| 6 | Design a document-ingestion pipeline for scanned PDFs | Layout, tables, OCR fallback |
| 7 | Design model routing across a cheap, mid, and frontier model | Quality/cost tradeoff |
| 8 | Design guardrails for a customer-facing answer bot | Injection, PII, output policy |
| 9 | Design observability and on-call for an LLM service | What pages at 3am |
| 10 | Design a fine-tuning pipeline and decide if it is warranted | Dataset, eval, rollback |
| 11 | Design a caching layer for LLM responses | Exact vs semantic, invalidation |
| 12 | Design the migration from prototype to 10× traffic | Bottlenecks, budget, team split |

## Scoring guide

- **0–6:** not ready. Rewrite the eval and failure sections first; they carry the
  most weight.
- **7–10:** interview-viable with a strong portfolio. Fix the weakest two rows.
- **11–14:** strong. Use these as the ones you read out loud in interviews.

Keep every rep. The month-9 and month-12 mocks should reuse prompts 1, 2, 5, and 12 —
they are the closest to real loops for product-engineer roles.
