# P0 · Setup + Python for AI

**Status:** Planned · **Sessions:** 8–12 · **Type:** Required

## Goal

Convert TypeScript fluency into Python fluency, stand up the toolchain the rest of
the track depends on, and publish the blog that every later gate needs. No AI
concepts here. This phase is deliberately boring.

## Why

You already know how to structure code, test, and ship. What you do not have is
Python's idioms, packaging, typing, and async story. Skipping this costs you
10–15% of velocity on every later phase, which is far more than the phase costs.

## Build

1. **Hardware and stack check.** Record RAM, VRAM, CPU cores, OS in the log.
   Install Ollama, pull `qwen3:4b` (or `qwen3:8b` at 16GB+ RAM), pull `bge-m3`.
   Verify a generation call and an embeddings call both work offline.
2. **Toolchain.** `uv init`, `ruff`, `mypy --strict`, `pytest`, `pytest-asyncio`,
   `pre-commit`. One CI workflow that runs `ruff check`, `mypy`, `pytest` on PR.
   Copy the shape of `../../learn/github_pages_workflow/deploy.yml` for CI.
3. **Python-for-TS-devs exercises.** A small package `python_for_ai/` with eight
   exercises, each with a failing test first:
   - `types_and_protocols` — `typing.Protocol` vs TS interfaces, structural typing.
   - `dataclasses_vs_pydantic` — when each is the right tool.
   - `generators` — iterators, `yield`, lazy pipelines vs JS iterators.
   - `context_managers` — `with`, `contextlib`, resource cleanup.
   - `async` — `asyncio.gather`, `TaskGroup`, timeouts, cancellation.
   - `comprehensions` — list/dict/set comps, generator expressions.
   - `errors` — exception hierarchies, `raise from`, no bare `except`.
   - `packaging` — module layout, `pyproject.toml`, entry points, `uv run`.
4. **Blog.** New repo, GitHub Pages, the deploy workflow from `learn/`. First post
   published: *"Why an AI engineer needs almost no ML math"* — argue the plan's own
   thesis, and be honest about what math you did need later.

## Deliverable

```
python-for-ai/            # uv project, strict mypy, 8 exercises + tests
.github/workflows/ci.yml  # ruff + mypy + pytest
blog/                     # live on GitHub Pages
```

## Done when

- [ ] `uv run pytest` green from a clean clone on a machine that is not yours.
- [ ] `mypy --strict` clean. No `# type: ignore` without a comment saying why.
- [ ] Ollama generation and embeddings calls succeed offline, from a script.
- [ ] Blog has a live URL, linked from `log/P0-setup.md`.
- [ ] Hardware numbers recorded, model choice justified in one line.

## Numbers to record

| Metric | Why |
| --- | --- |
| tokens/sec for chosen model on your hardware | Sets every later latency budget |
| embeddings/sec for `bge-m3` on CPU | Determines ingestion size for P3 |
| cold start of an Ollama call | You will hit this in every demo |

## Blog angle

Lead with the strongest counterargument to your own plan: "you cannot do AI
without math". Then dismantle it with the specific things you *do* need (token
cost curves, similarity geometry, eval statistics) and the things you do not
(backprop derivation).

## Kill criteria

If exercise 8 (packaging) drags past two sessions, ship the package with four
exercises and move on. Packaging details will resurface in P1 anyway.

## Resources

See `../resources.md` → P0.
