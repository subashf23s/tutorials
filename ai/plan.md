# AI Engineering — plan

Working plan for the track. It records the decisions that shaped it, the gate
contract every phase must satisfy, what each phase ships, and what is deliberately
left out. The project specs in `projects/` are the assignments; this document is
the map and the rulebook.

## Starting point

Strong developer, weak ML. Fluent in TypeScript/JS, APIs, git, frontend, CI
(this repo already runs GitHub Actions and AWS SAM). Little Python, no model
training, no vector databases, no production LLM systems.

The plan therefore spends its first two phases converting dev strength into AI
engineering strength, and only then teaches the ML that a shipping engineer
actually needs — how tokens, embeddings, attention, and context cost work, plus
one from-scratch build so nothing stays magic.

## Decisions locked

These came out of the planning rounds. Each is reversible, but do not revisit one
mid-phase — that is how tracks stall.

| Decision | Choice | Why |
| --- | --- | --- |
| Primary language | **Python-first**, TS only for UI | The ecosystem, the tutorials, and the job market are Python. TS-first caps you. |
| Mental model of ML | **Conceptual depth + one from-scratch GPT** | Enough to reason about cost and failure, not enough to waste six months on backprop. |
| Framework posture | **Minimal-framework-first, then compare** | Raw SDK + Pydantic + FastAPI is the skill. LangGraph/CrewAI/ADK/AutoGen get one comparative phase (P6). |
| Capstone | **New dedicated repo** (not obolearn/openmenu/tradeze) | Portfolio artifact should not inherit product constraints or private data. |
| Artifacts | **Blog required; video P5/P8; PRs opportunistic** | Three mandatory channels per gate is how people stall at gate 2. |
| Stack | **Local + free tiers** | No GPU, no budget. Provider abstraction in P1 makes free tiers survivable. |
| Progress measure | **Project gates, no dates** | No deadline. A phase closes when its boxes close, not when a calendar says so. |
| Certifications | **Skip** | Datacamp/Associate certs are not the signal; a repo with evals is. |

## Open decisions (resolve in P0, one line each in `log/P0-*.md`)

1. **Hardware.** Record RAM and VRAM. Rule: under 16GB RAM → `qwen3:4b` + `bge-m3`
   on CPU; 16GB+ → `qwen3:8b` for generation, embeddings stay on CPU.
2. **Capstone corpus.** Default: Nepali policy/legal PDFs (multilingual retrieval is
   a real differentiator and almost nobody's portfolio has it). Fallbacks: a
   framework's docs, or this `tutorials/` repo. Ingestion is corpus-agnostic — this
   is one config line, not a rewrite.
3. **Blog host.** Reuse `../learn/github_pages_workflow/deploy.yml` in a fresh
   `blog` repo with GitHub Pages. Setup is a P0 task, not a phase.

## The gate contract

Every phase ends the same way. A phase is **not done** until all four are true.

- [ ] **Run** — the deliverable starts from a clean clone with documented commands.
- [ ] **Numbers** — the phase's metrics are recorded in `log/PN-*.md` in a table.
- [ ] **Writeup** — blog post published, linked from the log.
- [ ] **Next** — the following phase's prerequisites are explicitly ticked.

Two rules that make the gate real:

1. **Numbers before prose.** If you cannot state a number for the phase's metric,
   you cannot claim the box.
2. **Kill criteria.** A phase over ~2× its session budget gets scoped down, not
   extended. P6 and P7 are explicitly allowed to stay thin.

## Phase map

Sessions are 2–3 focused hours. Ranges, not commitments.

| # | Phase | Status | Sessions | Gate artifact |
| --- | --- | --- | --- | --- |
| P0 | Setup + Python for AI | Required | 8–12 | Blog live + 8 typed Python exercises green in CI |
| P1 | LLM API fluency | Required | 8–10 | Provider-agnostic client with cost/latency numbers |
| P2 | Transformer from scratch | Core | 8–12 | Tiny GPT trained on CPU + KV-cache cost note |
| P3 | RAG v1 | Required | 15–20 | Hybrid RAG service + `recall@k` baseline |
| P4 | Eval harness | Required | 10–14 | Golden set, calibrated judge, eval gate in CI |
| P5 | Agents + MCP | Core | 12–16 | Tool loop with budgets + MCP server + demo |
| P6 | Framework comparison | Elective | 8–12 | Same flow rebuilt 4 ways + tradeoff matrix |
| P7 | Fine-tuning | Elective | 8–12 | QLoRA run + honest verdict vs RAG baseline |
| P8 | Capstone launch | Required | 12–18 | Deployed, observed, guarded, demoed |

**Required spine:** P0 → P1 → P3 → P4 → P8. This is the hireable minimum
(~55–75 sessions). Everything else adds depth.

**Core:** P2 and P5. Do them unless motivation is failing — P2 is what stops
context-window costs from feeling arbitrary, P5 is what makes the capstone
consumable by other agents.

**Elective:** P6 and P7. Valuable, skippable, and explicitly timeboxed. P6 is a
survey, not a conversion. P7's expected answer is "RAG was enough" — that is a
finding, not a failure.

Order note: P2 can move after P3 if you need a win early. Do not move P4 after P5;
agents are unmanageable without evals.

## Capstone: Revision Radar

An eval-first RAG service over a real corpus, exposed three ways — HTTP, CLI, MCP —
with a regression eval suite that blocks merge in CI.

Full spec: [`projects/CAPSTONE.md`](./projects/CAPSTONE.md). It evolves with the
track: P3 builds retrieval, P4 makes it measurable, P5 makes it agent-consumable,
P8 makes it shippable.

Why this and not an agent framework showcase: evals are the strongest hiring
signal and the rarest portfolio item. RAG supplies ingestion, retrieval, ranking,
streaming, deployment, and cost control — the durable half of the job. Agents go
on top as a thin layer, not as the thesis.

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Runtime | Python 3.12 + `uv` | `uv sync`, `uv run`; no conda |
| Lint/type | `ruff`, `mypy --strict` | Strict from P0 or you will never catch up |
| Test | `pytest`, `pytest-asyncio` | Fake provider for offline tests |
| API | FastAPI + Pydantic v2 | Structured output and validation share one model |
| Generation | Ollama `qwen3:4b` / `qwen3:8b` | Free-tier APIs via the P1 abstraction |
| Embeddings | `bge-m3` (multilingual) or `nomic-embed-text` | `bge-m3` if the corpus is Nepali/English mixed |
| Rerank | `ms-marco-MiniLM-L-6-v2` cross-encoder on CPU | Small, fast, good enough to demonstrate lift |
| Vector store | Qdrant (Docker; embedded mode in CI) | `pgvector` comparison is a P3 stretch |
| Tracing | Arize Phoenix first, Langfuse when self-hosting pays off | Local, zero infra to start |
| Evals | Own harness + `ragas` metrics + `promptfoo` for prompt diffing | Own harness is the point |
| Scheduler | GitHub Actions | Eval gate on PR, nightly drift run |
| Deploy | Hugging Face Spaces (Docker, free CPU) | Qdrant Cloud free tier or embedded corpus |

Free-tier model providers, all behind the P1 abstraction: Groq, Google AI Studio,
Cerebras, OpenRouter free models, Mistral La Plateforme. Expect 429s. Handling
them is part of P1, not an obstacle to it.

## Skills matrix

Tick honestly. A tick means "I have shipped this and can defend it in review".

| Skill | Phase |
| --- | --- |
| Typed Python, packaging with `uv`, `mypy --strict` | P0 |
| Async Python, `asyncio`, FastAPI request lifecycle | P0–P1 |
| Provider-agnostic LLM client, streaming, retries, backoff | P1 |
| Structured output via schema, schema repair, validation failures | P1 |
| Token accounting, cost per request, cache hit economics | P1 |
| Prompt versioning and diffing as code | P1 |
| Tokenizers, BPE, vocab, why token counts differ per model | P2 |
| Attention, KV cache, context-length cost curve | P2 |
| Embeddings, cosine similarity, dimensionality tradeoffs | P3 |
| Chunking strategy, metadata, dedupe, incremental ingestion | P3 |
| Hybrid retrieval (BM25 + dense), reranking, citation grounding | P3 |
| Retrieval metrics: `recall@k`, MRR, nDCG | P4 |
| LLM-as-judge, position bias, judge/human agreement | P4 |
| Prompt regression testing and eval gates in CI | P4 |
| Tool calling, step/token/cost budgets, loop detection | P5 |
| MCP server design and consumption | P5 |
| Human-in-the-loop approval and sandboxed execution | P5 |
| Framework tradeoffs: LangGraph, CrewAI, ADK, AutoGen | P6 |
| Dataset curation for fine-tuning; when *not* to fine-tune | P7 |
| LoRA/QLoRA mechanics, adapter training, eval vs baseline | P7 |
| Observability, tracing, per-request cost attribution | P8 |
| Guardrails: prompt injection, PII, output validation | P8 |
| Governance: provenance, licensing, retention, model cards | P8 |
| Deploy, rate-limit, auth, and cold-start behaviour | P8 |

## Anti-patterns

1. **Tutorial hell.** No video, course, or certificate ticks a gate box. Only a
   repo with numbers does.
2. **Framework tourism.** No LangChain before P6, and only to compare. If you find
   yourself reading chain docs in P3, stop.
3. **Fine-tuning before evals.** P7 without P4 is guessing with extra steps.
4. **"It looks good."** A quality claim without a metric is a hypothesis.
5. **Three artifacts per gate.** Blog only. Video twice. PRs when earned.
6. **Architecture astronautics.** No Kubernetes, no Kafka, no microservices. One
   FastAPI app, one Qdrant, one Postgres if needed. Local-first.
7. **Chasing model releases.** Pin models per phase. Upgrade only when the eval
   harness can prove the upgrade.

## Artifact policy

| Channel | Required | Notes |
| --- | --- | --- |
| Blog | Every gate | ~800–1500 words. Lead with the number, then the failure, then the fix. |
| YouTube | P5, P8 | 3–6 min. Demo the failure case, not just the happy path. |
| Open source | Opportunistic | One real PR to a library you actually hit a bug in. No drive-by typo PRs. |

Blog posts are the compounding asset: nine posts across nine phases is a public
record of judgement, which is what interviews are actually probing.

## Status

| Phase | Gate | Status |
| --- | --- | --- |
| P0 | Setup + Python for AI | Planned |
| P1 | LLM API fluency | Planned |
| P2 | Transformer from scratch | Planned |
| P3 | RAG v1 | Planned |
| P4 | Eval harness | Planned |
| P5 | Agents + MCP | Planned |
| P6 | Framework comparison | Planned |
| P7 | Fine-tuning | Planned |
| P8 | Capstone launch | Planned |

Flip a row to **Live** only when its four boxes are ticked in `log/`.
