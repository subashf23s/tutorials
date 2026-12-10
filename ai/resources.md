# AI Engineering — resources

Curated, not exhaustive. Each item earns its place by being directly consumable in
a phase. If a link has no phase next to it, it is background, not an assignment.

Sources already in this repo: [`../youtube_notes/ai/`](../youtube_notes/ai/) — five
notes from video watching. They map to phases below, with what to keep and what to
discard.

## P0 · Python for AI

- [`docs.astral.sh/uv`](https://docs.astral.sh/uv/) — project + lockfile. Use this, not pip/conda.
- [`docs.pydantic.dev`](https://docs.pydantic.dev/) — v2 models; this is your schema layer for everything later.
- [`fastapi.tiangolo.com`](https://fastapi.tiangolo.com/) — tutorial section only; `async` and dependencies.
- [`docs.python.org/3/library/asyncio.html`](https://docs.python.org/3/library/asyncio.html) — task model, `gather`, timeouts.
- [`mypy.readthedocs.io/en/stable/command_line.html`](https://mypy.readthedocs.io/en/stable/command_line.html) — strict flags; do not negotiate with yourself.
- [`learn/github_pages_workflow/deploy.yml`](../learn/github_pages_workflow/deploy.yml) — the blog deploy workflow, already working.

## P1 · LLM API fluency

- [`applied-llms.org`](https://applied-llms.org/) — "What We've Learned From a Year of Building with LLMs". The single highest-value read in this track. Read it twice.
- [`eugeneyan.com/writing/llm-patterns/`](https://eugeneyan.com/writing/llm-patterns/) — evals, RAG, guardrails as system patterns.
- [`platform.openai.com/docs/guides/structured-outputs`](https://platform.openai.com/docs/guides/structured-outputs) — schema-constrained decoding, refusal cases.
- [`docs.anthropic.com`](https://docs.anthropic.com/) — tool use, streaming events, long-context guidance.
- Provider free tiers to wire behind the abstraction: [`groq.com`](https://groq.com/), [`aistudio.google.com`](https://aistudio.google.com/), [`openrouter.ai`](https://openrouter.ai/), [`cerebras.ai`](https://cerebras.ai/).

## P2 · Transformer from scratch

- [`karpathy.ai/zero-to-hero.html`](https://karpathy.ai/zero-to-hero.html) — do the GPT and tokenizer videos, skip the rest for now.
- [`github.com/karpathy/nanoGPT`](https://github.com/karpathy/nanoGPT) — read `model.py` line by line; do not train it on a GPU you do not have.
- [`github.com/karpathy/minbpe`](https://github.com/karpathy/minbpe) — tokenizer from scratch, with tests.
- [`github.com/rasbt/LLMs-from-scratch`](https://github.com/rasbt/LLMs-from-scratch) — book-shaped, CPU-friendly exercises, useful for the attention and KV-cache chapters.
- [`huggingface.co/docs/transformers`](https://huggingface.co/docs/transformers) — only the tokenizer and generation-config pages.

## P3 · RAG v1

- [`qdrant.tech/documentation`](https://qdrant.tech/documentation/) — hybrid search, payload filtering, quantization.
- [`qdrant.tech/articles/hybrid-search/`](https://qdrant.tech/articles/hybrid-search/) — the BM25 + dense fusion recipe you will implement.
- [`anthropic.com/news/contextual-retrieval`](https://www.anthropic.com/news/contextual-retrieval) — chunk context headers; cheap lift, worth copying.
- [`docs.ollama.com`](https://docs.ollama.com/) — model pulls, embeddings endpoint, keep-alive.
- [`github.com/qdrant/fastembed`](https://github.com/qdrant/fastembed) — embeddings without a Python ML stack headache.
- PDF extraction: `pymupdf` docs for layout-aware text, `tesseract` only if the corpus is scanned.

## P4 · Eval harness

- [`hamel.dev`](https://hamel.dev/) — evals, error analysis, "look at your data" posts. Start with the evals section.
- [`github.com/explodinggradients/ragas`](https://github.com/explodinggradients/ragas) — faithfulness, answer relevance, context precision; use the metrics, keep your own runner.
- [`github.com/promptfoo/promptfoo`](https://github.com/promptfoo/promptfoo) — prompt diffing in CI, assertions, model comparison.
- [`eugeneyan.com/writing/evals/`](https://eugeneyan.com/writing/evals/) — eval design before tooling.

## P5 · Agents + MCP

- [`modelcontextprotocol.io`](https://modelcontextprotocol.io/) — spec, server quickstart, tool schemas.
- [`github.com/modelcontextprotocol/python-sdk`](https://github.com/modelcontextprotocol/python-sdk) — the SDK you will expose tools with.
- [`docs.anthropic.com/en/docs/build-with-claude/tool-use`](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — the tool loop, stop reasons, error results.
- [`github.com/anthropics/claude-cookbooks`](https://github.com/anthropics/claude-cookbooks) — agent patterns with real failure handling.
- Prompt injection: OWASP LLM Top 10 entry on the topic, plus Simon Willison's `prompt-injection` tag. Assume retrieved text is hostile.

## P6 · Framework comparison

- [`github.com/langchain-ai/langgraph`](https://github.com/langchain-ai/langgraph) — state machine, checkpointing, interrupts.
- [`github.com/crewAIInc/crewAI`](https://github.com/crewAIInc/crewAI) — role/task delegation model.
- [`github.com/google/adk-python`](https://github.com/google/adk-python) — Google's agent dev kit.
- [`github.com/microsoft/autogen`](https://github.com/microsoft/autogen) — multi-agent conversation patterns.
- A2A: [`github.com/a2aproject/A2A`](https://github.com/a2aproject/A2A) — read the spec, do not build on it yet.

## P7 · Fine-tuning

- [`huggingface.co/docs/peft`](https://huggingface.co/docs/peft) — LoRA/QLoRA configs, target modules.
- [`huggingface.co/docs/trl`](https://huggingface.co/docs/trl) — `SFTTrainer` path.
- [`github.com/unslothai/unsloth`](https://github.com/unslothai/unsloth) — Colab-friendly QLoRA notebooks for small models.
- Dataset curation: your own P1–P5 traces are the dataset. That is the lesson.

## P8 · Observability, guardrails, governance

- [`arize.com/docs/phoenix`](https://arize.com/docs/phoenix) — local tracing, spans, retrieval inspection.
- [`langfuse.com/docs`](https://langfuse.com/docs) — self-hosted alternative, cost dashboards.
- [`owasp.org/www-project-top-10-for-large-language-model-applications/`](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — the guardrail checklist.
- [`huggingface.co/docs/hub/model-cards`](https://huggingface.co/docs/hub/model-cards) — model/data card format for governance.
- [`huggingface.co/docs/hub/spaces-sdks-docker`](https://huggingface.co/docs/hub/spaces-sdks-docker) — free CPU deploy target.

## Books

| Book | Use |
| --- | --- |
| *AI Engineering*, Chip Huyen (O'Reilly) | Reference for P1/P4/P8. Read chapters out of order as phases demand. |
| *Build a Large Language Model (From Scratch)*, Sebastian Raschka | Companion to P2, CPU-friendly. |
| *Designing Machine Learning Systems*, Chip Huyen | Only if you go for MLE roles; not required here. |

## From `../youtube_notes/ai/`

| Note | Verdict |
| --- | --- |
| `ai-plan-2027.md` | Use as a checklist of topics, not an order. Its framework spine is inverted by this plan: build raw, then compare in P6. |
| `how-id-learn-ai-engineering-2027.md` | Keep "connect to a model through an API" and "RAG" as P1/P3 goals. Drop the cert path. |
| `Fastest_way_to_become_an_AI_Engineer_in_2027.md` | Empty; capture the video's claims here before they evaporate. |
| `opensource_ai_money.md` | Background for monetization later, irrelevant to the technical gates. |
| `pstack-ships-code-with-ai.md` | Adopt the test-first and diff-cleanup habits for every phase. Its agent-planning loop is the workflow for P5–P8. |
