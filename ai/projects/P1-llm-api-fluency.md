# P1 · LLM API fluency

**Status:** Planned · **Sessions:** 8–10 · **Type:** Required

## Goal

A provider-agnostic client library that you would be comfortable putting in front
of paying users: streaming, structured output, retries with jitter, rate-limit
budgeting, token accounting, and prompt versioning. Built against at least two
providers, one of them free-tier hosted and one of them local.

## Why

Most "AI engineer" failure in interviews is not model knowledge, it is not knowing
what happens when the API returns 429, truncates output, or returns prose instead
of JSON. This phase is where dev strength becomes an advantage: it is ordinary
distributed-systems work with a weird backend.

## Build

1. **Core interface.** `LLMClient` protocol with `generate`, `stream`,
   `generate_structured`. Two implementations: `OllamaClient` (local) and
   `OpenAICompatClient` (Groq/OpenRouter/Cerebras — one client, several base URLs).
   A `FakeClient` for tests: deterministic, no network, records calls.
2. **Streaming.** Server-sent events through the whole stack. Handle partial
   chunks, mid-stream errors, and client disconnects without leaking tasks.
3. **Structured output.** Pydantic model → JSON schema → parse → repair loop
   (max 2 attempts) → typed exception on failure. Test with a fake provider that
   returns three classes of garbage: truncated JSON, valid JSON wrong shape,
   prose refusal.
4. **Resilience.** Retry with exponential backoff + jitter, honour `Retry-After`,
   circuit-break per provider, and a fallback chain (Groq → Cerebras → local).
   Test with a mock server that returns 429/500/502 on a schedule.
5. **Accounting.** Token counts per call, cost per call from a price table, rolling
   budget with a hard cap, and a `--budget` guard on the CLI that fails closed.
6. **Prompt versioning.** Prompts as files with front-matter (model, temperature,
   version, changelog). A `prompts diff v1 v2` command. No prompts in string
   literals anywhere.
7. **Caching.** Exact-match response cache keyed by prompt hash + model + params.
   Measure hit rate. Semantic caching is optional and probably a bad idea — say so
   in the post if you try it.

## Deliverable

```
llm-client/           # package + CLI
  clients/            # ollama, openai_compat, fake
  structured.py       # schema, parse, repair
  resilience.py       # retry, circuit breaker, fallback
  accounting.py       # tokens, cost, budget
  prompts/            # versioned prompt files
tests/                # all offline, fake provider + mock HTTP
```

## Done when

- [ ] Same prompt runs against local Ollama and one hosted free tier, unchanged
      except config.
- [ ] The 3 garbage-output tests fail loudly before the repair loop, pass after.
- [ ] Injected 429 storm: request still succeeds, retry count and latency recorded.
- [ ] Cost report for 1,000 scripted calls, broken down by provider.
- [ ] `pytest` fully offline. CI never needs an API key.
- [ ] Blog published.

## Numbers to record

| Metric | Why |
| --- | --- |
| p50/p95 latency per provider | Becomes the capstone's baseline |
| cost per 1k calls per provider | Proves the free-tier budget |
| retry success rate under 30% injected 429s | The resilience number |
| cache hit rate on a realistic replay | Decides whether caching stays |

## Blog angle

"Everything I got wrong about prompt engineering." The real content: prompts are
schema-constrained programs, the failures are validation and transport failures,
and the fix is engineering, not better adjectives.

## Kill criteria

Semantic caching and multi-provider fallback are the two droppable items. Do not
drop the retry tests — those are the phase's whole value.

## Resources

See `../resources.md` → P1. Read `applied-llms.org` before starting.
