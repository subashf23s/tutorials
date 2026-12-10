# Resources

Curated for this roadmap only. Every item is here because it is usable in a
specific month. Anything that would tempt you into a framework tour or an ML
detour is listed at the bottom, explicitly ignored.

Rule: reading is review time, not build time. A resource only counts once it
changes something you shipped.

## Month 1–2 · Python, APIs, LLM client

- [`docs.astral.sh/uv`](https://docs.astral.sh/uv/) — project, lockfile, `uv run`. Non-negotiable.
- [`docs.pydantic.dev`](https://docs.pydantic.dev/) — v2 models; your schema layer for the next 17 months.
- [`fastapi.tiangolo.com`](https://fastapi.tiangolo.com/) — tutorial section, then async + dependencies.
- [`docs.python.org/3/library/asyncio-task.html`](https://docs.python.org/3/library/asyncio-task.html) — `gather`, `TaskGroup`, timeouts, cancellation.
- [`mypy.readthedocs.io/en/stable/command_line.html`](https://mypy.readthedocs.io/en/stable/command_line.html) — `--strict`, foreign stubs later if needed.
- [`applied-llms.org`](https://applied-llms.org/) — *What We've Learned From a Year of Building with LLMs*. The single highest-value read in this roadmap. Read it in month 1, reread in month 7.
- [`eugeneyan.com/writing/llm-patterns/`](https://eugeneyan.com/writing/llm-patterns/) — evals, RAG, guardrails as system patterns.
- [`platform.openai.com/docs/guides/structured-outputs`](https://platform.openai.com/docs/guides/structured-outputs) — schema-constrained output and refusal behaviour.
- [`docs.anthropic.com`](https://docs.anthropic.com/) — tool use, streaming event shapes, long-context guidance.
- Free-tier providers to wire behind one interface: [`groq.com`](https://groq.com/), [`aistudio.google.com`](https://aistudio.google.com/), [`openrouter.ai`](https://openrouter.ai/).

## Month 3 · Ingest, chunking, embeddings

- [`qdrant.tech/documentation`](https://qdrant.tech/documentation/) — collections, payload filters, snapshots.
- [`qdrant.tech/articles/hybrid-search/`](https://qdrant.tech/articles/hybrid-search/) — the dense + sparse fusion recipe for month 4.
- [`anthropic.com/news/contextual-retrieval`](https://www.anthropic.com/news/contextual-retrieval) — chunk context headers; cheap retrieval lift.
- [`docs.ollama.com`](https://docs.ollama.com/) — model management, embeddings endpoint, keep-alive.
- [`github.com/qdrant/fastembed`](https://github.com/qdrant/fastembed) — embeddings without an ML stack.
- `pymupdf` docs — layout-aware PDF extraction.

## Month 4–5 · RAG and retrieval metrics

- [`hamel.dev`](https://hamel.dev/) — error analysis and eval design. Read before writing the golden set; it changes what you build.
- [`eugeneyan.com/writing/evals/`](https://eugeneyan.com/writing/evals/) — eval design before tooling.
- [`github.com/explodinggradients/ragas`](https://github.com/explodinggradients/ragas) — faithfulness, answer relevance, context precision. Use the metrics, keep your own runner.
- `ir-measures` or hand-rolled `recall@k`/MRR/nDCG — hand-roll first; the point is understanding.
- [`rank-bm25` / `bm25s`](https://github.com/xhluca/bm25s) — sparse retrieval without Elasticsearch.

## Month 6 · Judge calibration and CI

- [`github.com/promptfoo/promptfoo`](https://github.com/promptfoo/promptfoo) — prompt diffing, assertions, CI integration.
- Cohen's kappa — any stats reference; the number matters more than the library.
- [`eugeneyan.com/writing/llm-evaluators/`](https://eugeneyan.com/writing/llm-evaluators/) — judge design, bias, agreement.

## Month 7 · Deploy, cost, load

- [`huggingface.co/docs/hub/spaces-sdks-docker`](https://huggingface.co/docs/hub/spaces-sdks-docker) — free CPU Docker deploys.
- [`docs.docker.com/build/building/multi-stage/`](https://docs.docker.com/build/building/multi-stage/) — a Dockerfile an interviewer will not wince at.
- `locust` or `k6` docs — the 50-request load test in month 10.

## Month 8–9 · MCP, agents, sandboxing

- [`modelcontextprotocol.io`](https://modelcontextprotocol.io/) — spec, server quickstart, tool schemas.
- [`github.com/modelcontextprotocol/python-sdk`](https://github.com/modelcontextprotocol/python-sdk) — the SDK you expose tools with.
- [`docs.anthropic.com/en/docs/build-with-claude/tool-use`](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — tool loop, stop reasons, error results.
- [`github.com/anthropics/claude-cookbooks`](https://github.com/anthropics/claude-cookbooks) — agent patterns with real failure handling.
- OWASP LLM Top 10, prompt-injection entry — assume retrieved text is hostile.
- Python `resource`, `subprocess`, `seccomp` basics — enough to bound a sandbox, not to build one.

## Month 10 · Observability and guardrails

- [`arize.com/docs/phoenix`](https://arize.com/docs/phoenix) — local tracing, spans, retrieval inspection.
- [`langfuse.com/docs`](https://langfuse.com/docs) — self-hosted alternative with cost dashboards.
- [`owasp.org/www-project-top-10-for-large-language-model-applications/`](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — the guardrail checklist you implement against.
- `presidio` docs — PII detection, if you do not hand-roll regexes.

## Month 11 · Frameworks (evaluation only)

- [`github.com/langchain-ai/langgraph`](https://github.com/langchain-ai/langgraph) — state machine, checkpointing, `interrupt`.
- [`github.com/crewAIInc/crewAI`](https://github.com/crewAIInc/crewAI) — roles, tasks, delegation.
- [`github.com/google/adk-python`](https://github.com/google/adk-python) — optional third comparison.
- A2A spec — read only. Do not build on it.

## Month 12 · Fine-tuning

- [`huggingface.co/docs/peft`](https://huggingface.co/docs/peft) — LoRA/QLoRA configs and target modules.
- [`huggingface.co/docs/trl`](https://huggingface.co/docs/trl) — `SFTTrainer`.
- [`github.com/unslothai/unsloth`](https://github.com/unslothai/unsloth) — Colab-friendly QLoRA notebooks.
- Your own month 2–9 traces — that is the dataset. No dataset means no fine-tune.

## Month 13 · Support economics

- Public support-deflection benchmarks and vendor docs (Intercom Fin, Zendesk AI) — read for *metric definitions*, not to copy products.
- `precision`/`recall`/`F1` refresher for ticket classification.

## Month 14–18 · Interviews

- See `interview/` in this folder. It is the only interview resource you need.
- Company engineering blogs for the 10 companies you are targeting — read one post
  per application, reference it in the cover note.

---

## Books (optional, not on the critical path)

| Book | Use |
| --- | --- |
| *AI Engineering*, Chip Huyen | Reference for months 2, 6, 10. Read chapters out of order. |
| *Build a Large Language Model (From Scratch)*, Raschka | Only if month 3 leaves you wanting the model-level view. |

## Ignored on purpose

- **MLOps / Kubernetes / Ray / Kubeflow / vLLM tuning.** Wrong role. Month 7 needs
  one Dockerfile, not a platform.
- **Full ML math and backprop derivations.** Never required in this roadmap. If you
  want it, do it after you are hired.
- **Certification courses.** Datacamp, Coursera, and vendor certs do not tick a box.
- **LangChain tutorials before month 11.** They will teach you a wrapper and cost
  you the ability to explain the underlying loop.
- **Agent-framework influencer content.** Usually a demo, rarely a measurement.
- **LeetCode beyond the `interview/coding.md` list.** Respect the timebox.
