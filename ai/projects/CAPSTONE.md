# CAPSTONE · Revision Radar

The portfolio artifact. An eval-first RAG service over a real corpus, consumable as
an HTTP API, a CLI, and an MCP server, with quality gated in CI.

Built across P3 → P4 → P5, hardened in P8. This document is the product spec; the
phase specs are the schedule.

## Problem

Ask a question of a document collection you actually care about and get a cited
answer you can verify, or a refusal you can trust. Then let an agent use the same
service as a tool without letting it run away with your budget or your filesystem.

Default corpus: Nepali policy/legal PDFs (multilingual, mixed Devanagari/Latin,
scanned and digital mixed). Fallback corpora: a framework's documentation, or this
`tutorials/` repo. Corpus choice is one line in `config.toml`.

Why this corpus: multilingual retrieval is genuinely hard, almost nobody's portfolio
has it, and it makes the tokenizer finding from P2 directly relevant instead of
decorative.

## Interfaces

| Surface | Contract | Built in |
| --- | --- | --- |
| HTTP | `POST /search`, `POST /ask` (SSE), `GET /health`, `GET /stats` | P3 |
| CLI | `ingest`, `search`, `ask`, `stats`, `evals` | P3–P4 |
| MCP | `search`, `ask`, `fetch_doc`, `list_sources` | P5 |

## Architecture

```
            ┌──────────────┐
 corpus ───▶│  ingest      │──▶ raw store (disk, content-hashed)
            │  load/chunk  │
            └──────┬───────┘
                   ▼
            ┌──────────────┐      ┌──────────────┐
            │  embed       │─────▶│   Qdrant     │ dense + sparse
            └──────────────┘      └──────┬───────┘
                                         ▼
            ┌──────────────┐      ┌──────────────┐
 query ────▶│  retrieve    │◀────▶│  fuse +      │
            │  dense+bm25  │      │  rerank      │
            └──────┬───────┘      └──────────────┘
                   ▼
            ┌──────────────┐      ┌──────────────┐
            │  answer      │─────▶│  citations   │──▶ API / CLI / MCP
            │  + refusal   │      │  validator   │
            └──────┬───────┘      └──────────────┘
                   ▼
            ┌──────────────┐
            │  evals +     │──▶ CI gate, EVALS.md
            │  traces      │
            └──────────────┘
```

## Quality targets

Set these as initial thresholds in `evals/thresholds.yml`; adjust once you have a
baseline, then never loosen them to make a PR pass.

| Property | Target | Rationale |
| --- | --- | --- |
| `recall@10` (retrieval, gold chunk present) | ≥ 0.85 | Below this, generation cannot save you |
| Citation validity | 1.00 | A wrong citation is worse than no answer |
| Faithfulness (judge, 1–5) | ≥ 4.0 mean | Grounded, not merely plausible |
| Refusal on unanswerable | ≥ 0.80 | Over-answering is the common failure |
| p95 `/ask` latency, local CPU | ≤ 8 s | Honest for a laptop demo |
| Cost per query, hosted path | ≤ $0.002 | Proves the free-tier economics |

## Non-goals

- Multi-tenant auth, billing, or a real user base.
- Web UI beyond a single demo page. The API is the product.
- Kubernetes, queues, or microservices. One app, one Qdrant, one compose file.
- Supporting arbitrary file types. PDF/MD/HTML only.
- Beating a frontier model on general QA. This is a *grounded* system.

## Repo layout

```
revision-radar/
  config.toml           # corpus, model, chunker, thresholds
  pyproject.toml        # uv, ruff, mypy strict
  revision_radar/
    ingest/             # loaders, chunkers, hashing, dedupe
    index/              # embeddings, collection versioning
    retrieve/           # dense, sparse, fusion, rerank
    answer/             # prompts, generation, citation validation, refusal
    api/                # FastAPI app
    agent/              # P5 loop, budgets, approvals, sandbox
    mcp_server/         # P5 tools
    cli.py
  evals/                # goldens, metrics, judge, runner, thresholds
  prompts/              # versioned prompt files
  tests/
  docker-compose.yml
  Dockerfile
  EVALS.md              # generated scoreboard
  README.md             # what a hiring manager reads
  docs/
    architecture.md
    governance.md       # provenance, licenses, retention, model cards
    decisions/          # ADRs: chunker, model, store, framework
```

## README bar

The repo's README must contain, in this order: one-paragraph problem statement,
architecture diagram, eval table with real numbers, `docker compose up` quickstart,
the API/MCP surface, the three most interesting failures you hit, and a link to the
blog series. If a stranger cannot run it in five minutes, the gate is not closed.

## Milestones

| Phase | Milestone |
| --- | --- |
| P3 | Ingest, retrieve, answer with citations, `/ask` streaming |
| P4 | Golden set, calibrated judge, CI gate, `EVALS.md` |
| P5 | MCP server, agent loop, approvals, sandbox, injection test |
| P8 | Tracing, guardrails, cost caps, deploy, demo, launch post |
