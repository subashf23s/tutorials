# P06 · Support Copilot 1.0 launch

**Month:** 7 · **Stage:** C · **Build hours:** ~24 · **Prereqs:** P04, P05

## Goal

A deployed, cost-capped, documented 1.0 that a stranger can use in five minutes and
an interviewer can audit in ten. This is the first artifact that goes in job
applications.

## Why

"Works on my machine" is the normal state of AI side projects. Finishing, deploying,
and documenting is rarer than it should be, and it is the cheapest way to look
senior.

## Build

1. **Container.** Multi-stage Dockerfile, non-root user, healthcheck, pinned
   dependency lock. `docker compose up` runs app + Qdrant with a seeded fixture
   corpus so it works without crawling.
2. **Configuration.** `config.toml` + env overrides: model, embedding model, chunk
   strategy, thresholds, budget. No hardcoded keys, no absolute paths.
3. **Cost caps.** Per-request token ceiling, per-hour spend cap, hard fail closed.
   `GET /stats` returns spend, remaining budget, cache hit rate, request count.
4. **Deploy.** Hugging Face Spaces (free CPU Docker) or equivalent. Public URL,
   cold-start measured, `scripts/smoke.sh` that hits `/health` and `/ask` and exits
   non-zero on failure. Wire the smoke script into CI on a schedule.
5. **README bar.** Problem in one paragraph, architecture diagram, eval table with
   real numbers, `docker compose up` quickstart, API surface, three known
   limitations, links to the post series.
6. **Docs.** `docs/architecture.md` (with the diagram), `docs/decisions/` ADRs for
   chunker, embedding model, retrieval mode, and store. One page each, three fields:
   context, decision, consequence.
7. **Load smoke.** 10 sequential and 10 concurrent requests; record p95 and error
   rate. The real failure report is month 10; this is just to prove it survives.
8. **Demo video.** 4 minutes: problem, live question with citations, a refusal, the
   eval table, cost per 1k queries, one limitation.

## Deliverable

```
support-copilot/
  Dockerfile
  docker-compose.yml
  config.toml
  scripts/smoke.sh
  docs/architecture.md
  docs/decisions/0001-chunker.md … 0004-store.md
  README.md                # meets the launch bar
```

## Done when

- [ ] Public URL serves `/ask` and `/health`; smoke script green from CI.
- [ ] Cold start measured and stated in the README.
- [ ] Budget breach returns a typed error, with a test.
- [ ] README passes the stranger test: someone unfamiliar runs it in under 5 minutes.
- [ ] Demo video and launch post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Deployed p50/p95 `/ask` | The number you will be asked for |
| Cold start, seconds | Free-tier reality, stated honestly |
| Cost per 1k queries, hosted path | Proves the economics |
| 10-concurrent error rate | First reliability datapoint |
| Eval scorecard at 1.0 | The claim the launch rests on |

## Demo + post

Post: **"Support Copilot 1.0: the numbers."** Not a feature tour. Architecture in one
diagram, the eval table, the refusal rate, the cost table, and the three things it
still gets wrong.

## Cut lines

Drop the second deploy target. Drop the ADRs to a single `docs/decisions.md` if time
is tight. Never drop the smoke test, the budget cap, or the eval table in the README.

## Resources

`../resources.md` → Month 7.
