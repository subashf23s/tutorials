# P8 · Capstone launch

**Status:** Planned · **Sessions:** 12–18 · **Type:** Required

## Goal

Turn Revision Radar from something that works on your machine into something a
stranger can use, watch, and audit. Deployed, traced, guarded, rate-limited, cost-
capped, documented, demoed.

## Why

The gap between "cool repo" and "hireable" is operability. Anyone can run a demo;
very few can state their p95, their cost cap, their injection policy, and their
data provenance. This phase produces exactly those statements.

## Build

1. **Tracing.** Phoenix or Langfuse spans around ingest, retrieve, rerank, generate,
   validate. Every span carries model, tokens, cost, latency, and trace id. One
   dashboard showing p50/p95 and cost per day.
2. **Cost control.** Per-API-key daily budget, per-request token cap, hard fail
   closed on breach. A `GET /stats` payload that reports spend and remaining budget.
   Test the breach path — it must return 402/429, not silently degrade.
3. **Guardrails.** Input: length caps, prompt-injection heuristics, PII detection on
   both question and answer. Output: citation validity, schema validation, blocked
   phrases. Every rejection is logged with a reason code and counted.
4. **Governance.** `docs/governance.md`: where the corpus came from, its license,
   retention policy for queries, model and embedding cards, known limitations,
   failure modes, and the accuracy numbers with sample sizes. Boring, and it is
   what makes the eval claims credible.
5. **Abuse resistance.** Rate limits per IP and per key, request size limits, and a
   timeout budget per request. Load-test with a local script: 50 concurrent
   `/ask` requests, report p95 and error rate, then tune.
6. **Deploy.** Multi-stage Dockerfile, embedded Qdrant or Qdrant Cloud free tier,
   Hugging Face Spaces (free CPU) or Fly. Cold-start measured and documented. The
   deployed instance must pass a smoke test script in CI.
7. **Demo video.** 3–6 minutes: problem, one real question with citations, one
   refusal, one injection attempt blocked, eval scoreboard, architecture, cost
   numbers. No slides; screen and voice.
8. **README and launch.** README meets the bar in `CAPSTONE.md`. Launch post ties
   the nine blog posts together into a narrative: what you built, what you
   measured, what you got wrong.

## Deliverable

```
revision-radar/
  Dockerfile           # multi-stage, non-root
  docker-compose.yml   # app + store, healthchecks
  docs/governance.md
  docs/architecture.md
  README.md            # problem, diagram, eval table, quickstart, failures
  scripts/smoke.sh     # runs against the deployed URL
.github/workflows/
  evals.yml            # eval gate on PR
  deploy.yml           # build + push + deploy
  nightly.yml          # drift run against the golden set
```

## Done when

- [ ] Public URL serves `/ask` and `/health`; smoke test passes from CI.
- [ ] Tracing dashboard shows the last 100 requests with cost and latency.
- [ ] Budget breach returns an error, not a degraded answer; test proves it.
- [ ] Injection attempt blocked and counted; PII redaction demonstrated.
- [ ] Load test recorded: 50 concurrent requests, p95, error rate.
- [ ] `docs/governance.md` complete with licenses and sample sizes.
- [ ] Demo video published, blog launch post published.
- [ ] README passes the stranger-in-five-minutes test (have someone try it).

## Numbers to record

| Metric | Why |
| --- | --- |
| Deployed p50/p95 `/ask` latency | The number you will be asked for |
| Cold-start time | Free-tier reality |
| Cost per 1k queries, hosted path | Proves the economics |
| Blocked/rejected request counts by reason | Guardrails actually working |
| Eval scorecard, final | The claim the whole track rests on |

## Blog angle

"I shipped the thing I could measure." Recap the scoreboard, the three failures that
mattered (chunking, judge bias, injection), and the cost table. End with what you
would do next at 10× traffic — showing scope awareness is worth more than the demo.

## Kill criteria

Drop `nightly.yml` and Fly as a second deploy target. Do not drop the smoke test,
the budget-breach test, or the governance doc — those three are the phase.

## Resources

See `../resources.md` → P8.
