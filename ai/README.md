# AI Engineering — track

A project-gated path from "strong developer, weak ML" to shipping evaluated AI
systems. Python-first, local-model-first, no GPU required, no paid APIs required.

- **[`plan.md`](./plan.md)** — the spine. Decisions, gate contract, phase map, skills matrix, anti-patterns.
- **[`resources.md`](./resources.md)** — curated sources, mapped to phases and to `../youtube_notes/ai/`.
- **[`projects/`](./projects/)** — one spec per phase. The spec is the assignment; `plan.md` is the map.
- **[`log/`](./log/)** — one build log per gate. Numbers live here, not in your head.

## How this track works

1. **One gate at a time.** A gate is four checkboxes (see `plan.md`). Do not start
   phase N+1 with phase N's boxes open. Depth is the point; skipping is not saving
   time, it is borrowing it.
2. **The spec is the assignment, not a tutorial.** Each `projects/PN-*.md` states
   the deliverable, the numbers you must record, and when to stop. It deliberately
   does not contain the implementation.
3. **Log every session.** Append to `log/PN-*.md` using `log/TEMPLATE.md`. A session
   that produced no number and no artifact did not happen.
4. **Ship the artifact.** Blog is the only required channel. Video for P5 and P8.
   Open-source PRs only when you actually hit a library bug.
5. **Cut scope, not quality.** Over budget on a phase? Remove a feature, keep the
   eval. Never the other way around.

## Layout

```
ai/
├── README.md                 # this file
├── plan.md                   # spine: decisions, gates, phases, skills matrix
├── resources.md              # reading list, phase by phase
├── log/
│   ├── TEMPLATE.md           # per-gate build log format
│   └── PN-*.md               # filled in as gates close
└── projects/
    ├── CAPSTONE.md           # Revision Radar — the thing a hiring manager opens
    ├── P0-python-for-ai.md
    ├── P1-llm-api-fluency.md
    ├── P2-transformer-from-scratch.md
    ├── P3-rag-v1.md
    ├── P4-eval-harness.md
    ├── P5-agents-and-mcp.md
    ├── P6-framework-comparison.md
    ├── P7-finetuning.md
    └── P8-capstone-launch.md
```

## Cost and hardware reality

Everything here runs on a laptop: Ollama for generation and embeddings, Qdrant in
Docker, free-tier APIs (Groq, Google AI Studio, Cerebras, OpenRouter) for anything
that needs a bigger model. There is no training bill and no cloud bill unless you
choose one. The one paid-ish line item is optional Colab Pro for P7; free T4 works.

## What this track is not

Not a math degree, not a certification path, not a framework tour. P6 exists to
prove frameworks are replaceable, not to teach you to depend on one.
