# P02 · LLM client

**Month:** 2 · **Stage:** A · **Build hours:** ~24 · **Prereqs:** P01

## Goal

One provider-agnostic client used by every later phase: streaming, structured
output, retries, rate-limit handling, token/cost accounting, and versioned prompts.
Tested entirely offline.

## Why

Nearly every "AI engineer" interview failure is operational: 429s, truncated JSON,
prose instead of JSON, silent cost blowups. This is ordinary distributed-systems
work with an unusual backend, and it is the part of the job you are already
qualified to do well.

## Build

1. **Interface.** `LLMClient` protocol: `generate`, `stream`, `generate_structured`.
   Implementations: `OllamaClient` (local) and `OpenAICompatClient` (Groq /
   OpenRouter / Cerebras via base URL). Plus `FakeClient` — deterministic, records
   calls, no network.
2. **Streaming.** SSE-compatible async iterator. Handle partial chunks, mid-stream
   errors, and client disconnect without leaking tasks. Test with a fake stream that
   errors at chunk 5.
3. **Structured output.** Pydantic model → JSON schema → parse → repair (max 2) →
   typed error. Three adversarial fixtures: truncated JSON, valid JSON wrong shape,
   prose refusal.
4. **Resilience.** Exponential backoff with jitter, `Retry-After` honoured, per-
   provider circuit breaker, fallback chain (hosted → hosted → local). Prove it with
   a mock HTTP server that returns 429/500/502 on a schedule.
5. **Accounting.** Tokens in/out per call, price table per model, cost per call,
   rolling budget with a hard cap that fails closed. A `cost-report` CLI.
6. **Prompts as code.** `prompts/*.md` with front-matter (id, version, model,
   temperature, changelog). Loader validates the schema. `prompts diff v1 v2`.
   No string literals containing instructions anywhere else in the codebase.
7. **Caching.** Exact-match cache keyed by hash(prompt, model, params). Report hit
   rate on a replay. Skip semantic caching, and write one paragraph on why.

## Deliverable

```
support-copilot/src/support_copilot/llm/
  base.py            # protocol + types
  ollama.py
  openai_compat.py
  fake.py
  structured.py
  resilience.py
  accounting.py
  prompts.py
prompts/             # versioned prompt files
tests/llm/           # all offline
```

## Done when

- [ ] Same call runs against Ollama and one hosted free tier, config-only difference.
- [ ] The three adversarial fixtures are covered by tests that fail without the
      repair loop.
- [ ] Injected 30% 429 storm completes successfully; retry count recorded.
- [ ] `cost-report` totals 1,000 scripted calls by provider and model.
- [ ] `pytest` passes with no API key and no network.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| p50/p95 latency per provider | The capstone's baseline |
| cost per 1k calls per provider | Proves $0 is viable |
| retry success rate under injected 429s | The resilience number |
| cache hit rate on replay | Decides if it survives to P04 |
| tokens for the same prompt, local vs hosted | Different tokenizers, different cost |

## Demo + post

Post: **"Prompts are programs, not prose"** — the three garbage-output fixtures, the
repair loop, and the retry table. Lead with the cost number.

Demo: 3 minutes — stream an answer, show the malformed-JSON repair, show the budget
cap refusing a call.

## Cut lines

Drop semantic caching (already planned), drop the third provider, drop the prompt
diff CLI if needed. Never drop the retry tests or the offline test suite.

## Resources

`../resources.md` → Month 1–2. Read `applied-llms.org` before starting.
