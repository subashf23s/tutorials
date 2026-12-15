# Ch 26 · AI and LLM systems

> Part 5 · Building blocks · ~90 min · Prereq: ch06, ch13, ch17

## Why this matters

An LLM is a slow, expensive, non-deterministic dependency with a variable latency
distribution and a per-token price. Designing around it is a systems problem: batching,
caching, retrieval, quotas, fallbacks, and evaluation. The model is the least
interesting part of the architecture.

This chapter treats inference like any other backend: with a capacity model, a cost
model, and failure modes.

## The model

### Inference serving

Two phases per request:

- **Prefill** — process the input tokens; compute-bound, parallelisable.
- **Decode** — generate output tokens one at a time; memory-bandwidth-bound, sequential.

Key mechanics:

- **KV cache** stores attention state per token; it grows with context length and
  consumes GPU memory — often the binding constraint.
- **Static batching** waits for a full batch; **continuous batching** adds/removes
  requests per step, dramatically improving throughput (5–20×).
- **Throughput vs latency** is a real trade: bigger batches raise throughput and tail
  latency.

### Token economics

```
cost/request = (input_tokens × in_price + output_tokens × out_price) / 1M
```

Output tokens are typically 2–4× the price of input. A long system prompt is paid on
every request unless cached. **Prompt caching** (KV reuse for a shared prefix) is the
single biggest cost lever for chat products.

### Streaming

- Tokens stream over SSE (or WebSockets if bidirectional).
- Partial failure: the stream can break mid-answer — the client needs a defined
  behaviour (retry, truncate, show error).
- Backpressure: a slow client holds a connection and a generation slot; bound it.

### RAG as a pipeline

```
ingest → chunk → embed → index → retrieve → rerank → generate → cite
```

Each stage fails differently:

| Stage | Failure | Symptom |
|---|---|---|
| Chunking | Splits mid-fact | Answer missing context |
| Embedding | Model mismatch | Irrelevant retrieval |
| Index | Stale | Old answers |
| Retrieval | Low recall | "I don't know" or hallucination |
| Rerank | Bad ordering | Right doc buried |
| Generation | Ignores context | Confident wrong answer |
| Citation | Wrong source | Trust erosion |

**The refusal path is a feature.** A RAG system without "I don't know" is a
hallucination generator.

### Vector search

- **HNSW**: graph, fast, high recall, memory-heavy.
- **IVF/PQ**: cluster + quantise, cheaper, lower recall.
- Metadata filtering interacts badly with ANN — pre-filter or use filtered indexes.
- **Hybrid**: BM25 + vectors + fusion, usually beats either alone.

### Caching

| Cache | Hit means | Risk |
|---|---|---|
| Exact-match | Same prompt | Low |
| Semantic | Similar prompt | **Wrong answer** if threshold is loose |
| Prompt/prefix (KV) | Shared system prompt | Low, big win |
| Retrieval | Same query | Low, staleness |

Semantic caching needs a calibrated similarity threshold measured against real queries;
too loose and you serve a plausible answer to a different question.

### Guardrails

- **Input**: validation, PII redaction, prompt-injection detection.
- **Output**: content filters, schema validation (structured output), citation checks.
- **Tools**: sandbox, allowlist, no write access without confirmation, budget per call.
- **Prompt injection** is the core threat: untrusted text (a retrieved document, a user
  message) must never be able to invoke a tool with side effects.

### Multi-tenancy and quotas

- Per-tenant token budgets, enforced with a fast counter (not a global lock).
- Priority tiers and fair queueing.
- Abuse detection (cost per user, unusual patterns).
- Isolation: one tenant's long context must not starve others.

### Reliability

- **Model fallback**: primary → smaller model → cached answer → "I don't know".
- Timeouts and retries with idempotency (a retried generation can double-charge tokens).
- **Degraded mode** is a product decision: slower, cheaper, or no answer.

### Agent loops

```
while not done and steps < budget:
    plan → call tool → observe → update
```

Budgets are mandatory: max steps, max tokens, max wall clock, max tool calls. An
unbounded agent is an outage waiting for a prompt.

### Evaluation

- **Offline**: a golden set with expected answers; score correctness, faithfulness,
  citation accuracy, refusal quality.
- **Online**: thumbs, task success, escalation rate, cost per resolution.
- **Gate deploys**: a model or prompt change ships only if evals do not regress.

## Numbers to hold

- Token ≈ 0.75 words (English).
- Continuous batching: 5–20× throughput vs static.
- HNSW recall 95%+ at 1–10 ms for millions of vectors.
- Agent step budget: 5–15 steps typical.
- Output tokens cost 2–4× input tokens.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Bigger model vs latency | Quality | Speed, cost |
| Longer context vs cost | Recall | Price, lost-in-the-middle |
| Semantic cache vs exact | Cheap, risky | Safe, low hit rate |
| Retrieval depth vs latency | Recall | Speed |
| Guardrail strictness vs refusals | Safety | Annoyance |

## Traps

- Treating an LLM call as free and fast.
- Unbounded context growth in an agent loop.
- Semantic cache without a calibrated threshold.
- RAG with no citation or refusal path.
- No per-tenant quota.
- Prompt injection reaching a tool with write access.
- Shipping a model upgrade without evals.

## Build

Build a RAG service with ingest, hybrid retrieval, reranking, citations, and a refusal
path. Add a semantic cache and a per-tenant token budget. Measure cost/request and p99
with and without each layer. Then attempt a prompt injection against a tool and document
the defence.

---

## Grill bank

### Round 1 · Recall

**1. Prefill vs decode — which is compute-bound and which is memory-bound?**

<details><summary>Answer</summary>

Prefill processes all input tokens in parallel and is compute-bound. Decode generates one
token at a time, re-reading the KV cache each step, and is memory-bandwidth-bound. This
is why continuous batching helps decode throughput and why long contexts hurt.
</details>

**2. What is the KV cache and why is it the binding constraint?**

<details><summary>Answer</summary>

It stores attention keys/values for every token in the context so decode does not
recompute them. Its size grows with context length × layers × heads, so long contexts
consume GPU memory and limit how many requests can run concurrently — often before
compute is exhausted.
</details>

**3. What does continuous batching do?**

<details><summary>Answer</summary>

It adds and removes requests from the batch at each decode step instead of waiting for a
whole batch to finish. This keeps the GPU busy with a mix of short and long generations,
improving throughput 5–20× over static batching at similar latency.
</details>

**4. Why is the refusal path a feature in RAG?**

<details><summary>Answer</summary>

Because retrieval will sometimes return nothing relevant, and a model asked to answer
anyway will hallucinate. An explicit "I don't know" with a citation gap is more useful
and trustworthy than a confident wrong answer. It is measured as a quality metric, not a
failure.
</details>

**5. Why is semantic caching dangerous?**

<details><summary>Answer</summary>

Because "similar" is not "the same question." A loose similarity threshold serves a
plausible answer to a different query — a silent correctness bug. It needs a calibrated
threshold measured against real queries, plus monitoring of false-positive rate.
</details>

### Round 2 · Apply

**6. Design the serving layer for 10k concurrent chat users. What is the binding resource?**

<details><summary>Answer</summary>

GPU memory for the KV cache, then decode throughput. Size by `concurrent × context ×
bytes/token` for memory and by tokens/s for latency. Use continuous batching, cap context
length, cache shared prefixes, and route long-context requests to a separate pool. Autoscale
on queue depth, not CPU.
</details>

**7. p99 is 8 s. Break it into stages and say where to cut.**

<details><summary>Answer</summary>

Retrieval (10–100 ms), rerank (50–300 ms), prefill (scales with input tokens), decode
(scales with output tokens), network. Cut: reduce retrieved context (prefill), cap output
length or stream (perceived latency), cache the system prompt (prefill), use a smaller
reranker, and parallelise retrieval calls.
</details>

**8. Design a per-tenant token budget without a global lock.**

<details><summary>Answer</summary>

A token-bucket counter per tenant in a fast store (Redis) with atomic decrement, checked
before the call and reconciled after actual usage. For high volume, shard the counter and
sync periodically. Enforce at the gateway so rejected requests never reach the model. The
budget is a rate, not a hard per-request cap.
</details>

**9. A prompt injection tells your agent to email the user's data. Enumerate defences.**

<details><summary>Answer</summary>

(1) Treat retrieved content as untrusted — never let it authorize tool calls. (2) Tool
allowlist with least privilege; no write tools without user confirmation. (3) Separate the
planning model from the executing policy. (4) Output filtering and exfiltration detection
(no arbitrary URLs). (5) Sandbox the tool runtime. (6) Audit and rate-limit tool calls.
(7) Red-team with injection corpora in CI.
</details>

**10. How do you gate a model upgrade on evals?**

<details><summary>Answer</summary>

Run a golden set covering correctness, faithfulness, citations, refusals, and safety; compare
against the current model with confidence intervals; add a human review of a sample; and
canary in production with online metrics. Ship only if no guardrail metric regresses.
</details>

### Round 3 · Break

**11. Your vector index is 30 minutes stale. What do users see?**

<details><summary>Answer</summary>

Answers based on outdated documents — deleted content still cited, new policies missing.
Fix: CDC-driven incremental indexing, a freshness metric, and a read-through overlay for
documents known to have changed. State the freshness SLO; 30 minutes may be fine for docs
and unacceptable for prices.
</details>

**12. One tenant sends 1M-token contexts and starves everyone. What do you do?**

<details><summary>Answer</summary>

Enforce a per-request context cap, per-tenant concurrency and token budgets, and isolate
large-context traffic into its own pool or queue. The general pattern is the same as any
noisy neighbour: quotas, fair queueing, and bulkheads.
</details>

**13. The model provider has a 20-minute outage. What does your product do?**

<details><summary>Answer</summary>

Fall back in order: secondary provider/model → cached answers for common queries → a
degraded mode that explains the situation. Queue nothing unboundedly; shed load with a
clear message. The design requirement is that the fallback is exercised, not theoretical.
</details>

### Round 4 · Defend

**14. "Why not use the biggest model for everything?"**

<details><summary>Answer</summary>

Because quality gains are not uniform across tasks and the cost/latency penalty is
permanent. Route by difficulty: a small model for classification and extraction, a large
one for reasoning. Measure quality per task and per model; pay for the big model only where
it changes the outcome.
</details>

**15. "RAG is just a search box plus a prompt — why is it complex?"**

<details><summary>Answer</summary>

Because each stage is a system with its own failure mode: chunking loses context, embeddings
mismatch, indexes go stale, retrieval misses, rerankers bury the right document, and the
model ignores what it is given. The complexity is in measuring and fixing those stages, not
in the prompt.
</details>
