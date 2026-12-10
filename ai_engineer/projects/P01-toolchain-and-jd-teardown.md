# P01 · Toolchain, Python conversion, JD teardown

**Month:** 1 · **Stage:** A · **Build hours:** ~24 · **Prereqs:** none

## Goal

Stand up the repo, CI, and publishing habit; convert TS fluency into typed Python;
and replace assumptions about the job market with a table of what 20 real job
descriptions ask for.

## Why

Two failure modes kill this roadmap in month 1. The first is starting with LangChain
tutorials instead of the language. The second is building what you assume employers
want. The JD teardown is the cheapest possible market research and it selects your
corpus, your stack, and your demo topics.

## Build

1. **Repo skeleton.** `support-copilot` on GitHub, public, with `pyproject.toml`
   (`uv`), `src/support_copilot/`, `tests/`, `docs/`, `README.md` (problem statement
   + status), and `.env.example`. MIT or Apache-2.0.
2. **Quality gate.** `ruff`, `mypy --strict`, `pytest`, pre-commit, and a GitHub
   Actions workflow running all three on PR. Badge in the README.
3. **Python conversion drills.** Eight exercises in `docs/drills/` with tests:
   - `typing_protocols` — structural typing vs TS interfaces.
   - `dataclasses_vs_pydantic` — when each is right.
   - `generators` — lazy pipelines vs JS iterators.
   - `context_managers` — `with`, `contextlib`, cleanup on exception.
   - `asyncio` — `gather`, `TaskGroup`, timeouts, cancellation.
   - `comprehensions` — list/dict/set, generator expressions.
   - `errors` — exception hierarchies, `raise from`, no bare `except`.
   - `packaging` — layout, entry points, `uv run`, editable install.
4. **JD teardown.** Collect 20 remote LLM/GenAI product engineer JDs (US/EU remote).
   Extract into a table: title, company, seniority, must-have skills, nice-to-have,
   framework mentions, eval mentions, agent mentions, salary/rate if listed. Compute
   frequencies. Then write the three things you will *not* learn because fewer than
   10% asked for them.
5. **Corpus choice.** From the teardown, pick one niche SaaS product used by the
   companies you target. Verify its public docs are crawlable, structured, and large
   enough (5k–20k chunks). Write `docs/corpus.md`: source, license/ToS, crawl policy,
   refresh cadence, known gaps.
6. **Publishing setup.** Blog (GitHub Pages or a static host), LinkedIn or X account,
   GitHub profile README. Publish post #1.
7. **Hardware baseline.** Record RAM, VRAM, tokens/sec for `qwen3:4b` and `qwen3:8b`
   if it fits, and embeddings/sec for `bge-m3` on CPU.

## Deliverable

```
support-copilot/
  pyproject.toml
  README.md                 # problem + status + badge
  .github/workflows/ci.yml
  docs/
    corpus.md               # chosen corpus, license, crawl plan
    drills/                 # 8 exercises + tests
    jd-teardown.md          # the 20-JD table + frequency findings
  src/support_copilot/__init__.py
  tests/
```

## Done when

- [ ] CI green on a PR; `mypy --strict` clean; no bare `except`.
- [ ] All eight drills have tests that failed before the implementation.
- [ ] `jd-teardown.md` has 20 rows and a frequency table, with the ignore-list.
- [ ] Corpus chosen, license verified, `docs/corpus.md` written.
- [ ] Blog live, post #1 published, linked from the repo README.
- [ ] Hardware numbers in `log/M01-*.md`.

## Numbers to record

| Metric | Why |
| --- | --- |
| % of JDs requiring Python / RAG / evals / agents / LangChain | Justifies the whole roadmap |
| Median salary or rate range | Anchors negotiation later |
| Corpus size: docs, pages, estimated chunks | Sizes months 3–4 |
| tokens/sec `qwen3:4b`, embeddings/sec `bge-m3` | Every later latency budget |

## Demo + post

Post: **"What 20 remote AI engineer JDs actually demand"** — the frequency table, the
three surprises, and the ignore-list. This is your first credibility artifact; it
proves you research before building.

Demo: a 3-minute walkthrough of the repo, CI, and the drills. Low stakes on purpose;
the goal is to break the seal on publishing.

## Cut lines

Drop drills 3 and 5 to "read later" if the month runs long. Never drop the JD
teardown or the corpus choice — months 3–13 depend on them.

## Resources

`../resources.md` → Month 1–2.
