# P08 · Guardrails, observability, and the failure report

**Month:** 10 · **Stage:** D · **Build hours:** ~24 · **Prereqs:** P07

## Goal

Make the service survivable: full tracing, input/output guardrails, per-request cost
attribution, and a published report on what breaks at 50 concurrent requests.

## Why

Month 7 proved it deploys. This month proves you can operate it. The 50-request
failure report is unusual, concrete, and reads as production experience — which is
exactly what remote teams are buying when they cannot watch you work.

## Build

1. **Tracing.** Phoenix or Langfuse spans around ingest, retrieve, rerank, generate,
   validate, and each agent step. Every span carries model, tokens, cost, latency,
   trace id. One dashboard for p50/p95 and daily spend.
2. **Cost attribution.** Per-request cost computed from tokens × price table, logged
   with the trace. `GET /stats` reports spend today, spend per endpoint, and cache
   hit rate.
3. **Input guardrails.** Max length, prompt-injection heuristics (instruction-like
   phrases in retrieved docs and user input), and PII detection on the question.
   Every rejection gets a reason code and a counter.
4. **Output guardrails.** Citation validity, schema validation, blocked-phrase list,
   PII redaction on the answer. Rejections counted by reason, returned as typed
   errors.
5. **Failure injection.** A test profile that forces: tool 500s, provider 429s,
   Qdrant timeouts, and malformed model output. Assert the user-facing behaviour for
   each (degrade, retry, refuse — never a 200 with an empty answer).
6. **Load test.** 50 concurrent `/ask` requests with `locust` or `k6` against the
   deployed instance. Record p50/p95/p99, error rate, timeouts, and what saturated
   first (model, CPU, memory, Qdrant connections). Then fix one bottleneck and
   re-run.
7. **Report.** `docs/load-report.md`: setup, results, bottleneck, fix, before/after.
   This is the month's post, and it is the most credible thing in the repo.

## Deliverable

```
support-copilot/
  src/support_copilot/guardrails/
    input.py, output.py, pii.py, reasons.py
  src/support_copilot/observability/
    tracing.py, cost.py
  tests/guardrails/, tests/failure_injection/
  docs/load-report.md
  scripts/loadtest.py
```

## Done when

- [ ] Dashboard shows 100 recent requests with cost and latency per span.
- [ ] Each guardrail has a test for reject and pass, with a reason code.
- [ ] Failure-injection suite passes: no silent empty answers under any injected fault.
- [ ] Load test run at 50 concurrent, bottleneck identified, one fix applied, re-run.
- [ ] `docs/load-report.md` published as the post.

## Numbers to record

| Metric | Why |
| --- | --- |
| p50/p95/p99 at 50 concurrent | The headline reliability number |
| Error rate and timeout rate under load | Where it actually fails |
| Rejections by guardrail reason | Proves guardrails run |
| Cost per request, p95 | Tail cost is what kills budgets |
| Bottleneck and post-fix delta | Shows you can debug under load |

## Demo + post

Post: **"What breaks at 50 concurrent requests."** Include the saturation point, the
ugly p99, and the fix. Do not smooth it over; the failures are the value.

## Cut lines

Drop PII detection to a regex list, drop p99 reporting. Never drop the load test or
the failure-injection suite.

## Resources

`../resources.md` → Month 10.
