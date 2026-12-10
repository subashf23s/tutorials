# AI Engineer — roadmap

The spine. It records the decisions this plan is built on, the 18-month stage map,
the monthly gates, the checkpoints that force honest pivots, and the rules that keep
10 hours a week from turning into an 18-month hobby.

Project specs live in `projects/`. This document is the contract; those are the
assignments.

---

## Decisions

Locked after the planning interviews. Each one is reversible, but not mid-stage —
that is how roadmaps die.

| Decision | Choice | Consequence |
| --- | --- | --- |
| Role target | LLM / GenAI product engineer | RAG, agents, evals, APIs. Not model training, not infra. |
| Market | Remote US/EU | Highest bar: async English, timezone overlap, public proof, referrals. |
| Language | Python-primary | ~2 months of conversion cost, then no ceiling. TS only for the demo UI. |
| Vertical | B2B SaaS support/docs | Crowded — differentiation is measurement, not novelty. |
| Flagship | Support Copilot | Deflection system: citations, refusal, routing, escalation, scorecard. |
| Corpus | Public docs of one niche SaaS | Chosen in month 1 from the JD teardown. Narrow beats broad. |
| Budget | $0 | Local judge model → 100-item golden set, 15–30 min eval runs. |
| Horizon | 12–18 months, 10 h/week | ~40 h/month, ~600–750 h total. Buffer month included. |
| Artifacts | Monthly demo + post | 18 public artifacts. Distribution is the real bottleneck. |
| Interview prep | 1.5 h/week from month 1 | Coding + AI system design, quarterly mocks. |
| Certifications | None | No course, cert, or video ticks a gate. |

### Three hard truths this plan is built around

1. **Distribution beats skill at your level.** A great repo with no audience loses
   to a decent repo with reach. Hence a demo and a post every single month.
2. **Support/docs RAG is saturated.** Everyone has a docs chatbot. What nobody has
   is a *measured* one: deflection rate, cost per resolution, refusal quality, evals
   blocking merges. Measurement is the product.
3. **18 months at 10 h/week has no slack.** One buffer month, three checkpoints,
   and explicit cut-lines are not pessimism — they are the only way this finishes.

---

## Weekly rhythm

| Block | Hours | Content | Cut first? |
| --- | --- | --- | --- |
| Build | 6 | Current project spec. One session minimum stays on the critical path. | Never |
| Publish | 2 | Post or demo, written in weekly slices. Never one big push. | Yes, but never two weeks running |
| Interview reps | 1.5 | One coding problem + one system-design prompt, rotating files. | Yes, in the last week of a crunch |
| Review | 0.5 | Read the log, pick next week's single priority, update this file. | No |

At 40 h/month: ~24 build, ~8 publish, ~6 interview, ~2 review.

---

## Stage map

Six stages, three months each. Each month closes with a demo and a post.

| Stage | Months | Theme | Exit proof |
| --- | --- | --- | --- |
| **A** | 1–3 | Convert and show up | Typed Python in CI, provider-agnostic LLM client, semantic search over real docs, 3 posts |
| **B** | 4–6 | Retrieval and measurement | Cited RAG with refusal, hybrid + rerank, eval harness gating CI |
| **C** | 7–9 | Agents and reliability | Deployed copilot, MCP server, budgeted agent loop, sandbox, injection defense |
| **D** | 10–12 | Differentiate and launch | Guardrails + tracing, framework shootout, fine-tune verdict, public 1.0 |
| **E** | 13–15 | Convert to interviews | Deflection engine, take-homes in public, 2 OSS PRs, applications open |
| **F** | 16–18 | Pipeline and buffer | 8–12 applications/month, referrals, mocks, negotiation, one buffer month |

---

## Monthly gates

| # | Month | Spec | Build | Demo / post |
| --- | --- | --- | --- | --- |
| 1 | Setup | P01 | Toolchain, CI, Python drills, 20-JD teardown, corpus choice, blog | "What 20 remote AI engineer JDs actually demand" |
| 2 | LLM client | P02 | Streaming, structured output, retries, cost accounting, 2 providers | "Prompts are programs, not prose" |
| 3 | Search | P03 | Ingest + 3 chunkers, embeddings, dense retrieval over real docs | "Chunking is the whole game" |
| 4 | RAG v1 | P04 | Hybrid search, rerank, citations, refusal floor, FastAPI + SSE | "Building a support copilot that says I don't know" |
| 5 | Retrieval evals | P05 | Golden set, recall@k/MRR/nDCG, chunker bake-off | "I broke my own retrieval three ways" |
| 6 | Eval harness | P05 | Local judge, calibration vs labels, bias check, CI gate | **"Evals before features"** ← the post that travels |
| 7 | Launch 1.0 | P06 | Hardening, cost caps, deploy, README bar, load smoke | "Support Copilot 1.0: the numbers" |
| 8 | MCP | P07 | MCP server, external host proof, tool schemas | "Your RAG should be an API for agents" |
| 9 | Agent | P07 | Tool loop, budgets, sandbox, injection tests | "My agent tried to read /etc/passwd" |
| 10 | Reliability | P08 | Guardrails, PII, tracing, 50-request failure report | "What breaks at 50 concurrent requests" |
| 11 | Shootout | P09 | Same flow in LangGraph + CrewAI, measured table | "I rebuilt the same agent three times" |
| 12 | Fine-tune | P10 | QLoRA on free Colab, eval vs baseline, verdict | "Fine-tuning was the wrong answer" |
| 13 | Deflection | P11 | Ticket classification, routing, escalation, feedback loop | "From answer bot to deflection engine" |
| 14 | Take-homes | P12 | Three timed take-homes in public, each a repo + writeup | "A take-home, in public, in 8 hours" |
| 15 | OSS + design | P12 | 2 real PRs, 6 system-design reps, resume/LinkedIn rebuild | "Contributing to the tools I use" |
| 16 | Applications | P12 | 8–12 applications, referral asks, 4 mocks | Pipeline update |
| 17 | Applications | P12 | Iterate on rejection feedback, targeted portfolio patches | "What 30 rejections taught me" |
| 18 | Buffer | — | Close gaps, negotiate, or absorb life | Retrospective |

Month 5 and 6 share P05 because retrieval metrics and the eval harness are one
project with two demos. Months 8 and 9 share P07. Months 14–18 share P12.

---

## Checkpoints

Real pass/fail. Failing one means changing direction, not working harder.

| Month | Pass criteria | If fail |
| --- | --- | --- |
| **6** | 6 posts live; one repo with a CI eval gate; ≥40 h logged in at least 5 of 6 months | Cut to the 8-month path: P01–P06 + P12 only, apply to narrower/local roles. Do not continue the 18-month plan on hope. |
| **12** | Copilot deployed and publicly demoed; 12 posts; measurable inbound (stars, replies, DMs, PRs) | Run a diagnosis month: is it positioning, portfolio quality, or audience? Fix exactly one. |
| **15** | Interviews happening, or concrete feedback explaining why not | Zero callbacks after 40 applications means the vertical or the market is wrong. Change one, re-run for 2 months. |

Additional early-warning signals, checked monthly in the log:

- Build block under 4 h/week for 3 consecutive weeks → the plan is stalling, cut scope.
- No post for 2 consecutive months → distribution has failed; drop a feature to buy
  the publishing time back.
- Eval numbers flat for 3 months → you are adding features to avoid measuring. Stop.

---

## Skills matrix

Tick only when shipped and defensible in review.

| Skill | Month |
| --- | --- |
| Typed Python, `uv`, `mypy --strict`, pytest, CI | 1 |
| Async Python, FastAPI request lifecycle, SSE | 1–2 |
| Provider-agnostic LLM client, streaming, retries, fallbacks | 2 |
| Structured output, schema repair, validation failure modes | 2 |
| Token/cost accounting, caching economics | 2 |
| Prompt versioning and diffing as code | 2 |
| Embeddings, cosine similarity, dimensionality tradeoffs | 3 |
| Chunking strategy, metadata, dedupe, incremental ingest | 3 |
| Dense vs sparse retrieval, fusion, reranking | 4 |
| Citation grounding and refusal policy | 4 |
| Retrieval metrics: `recall@k`, MRR, nDCG | 5 |
| LLM-as-judge, position bias, calibration vs human labels | 6 |
| Eval gates in CI, regression thresholds | 6 |
| Deploy, cost caps, rate limits, cold start | 7 |
| MCP server design, tool schemas, token-budgeted tool output | 8 |
| Agent loops, budgets, loop detection, approvals | 9 |
| Sandboxed execution, prompt-injection defence | 9 |
| Observability, tracing, per-request cost attribution | 10 |
| Guardrails: PII, output validation, refusal reasons | 10 |
| Framework tradeoffs: LangGraph, CrewAI, ADK | 11 |
| Dataset curation, QLoRA, when *not* to fine-tune | 12 |
| Ticket classification, routing, escalation policy | 13 |
| Deflection economics: cost per resolution, containment rate | 13 |
| AI system design under constraints | 1–18 |
| Async technical writing and demo communication | 1–18 |

---

## Hiring-signal map

What each deliverable proves, in the language of a hiring manager.

| Deliverable | Signal |
| --- | --- |
| P01 JD teardown post | You research before you build. Rare and immediately credible. |
| P02 cost/latency table | You treat the model as a metered dependency, not magic. |
| P03 chunker comparison | You know retrieval quality is upstream of prompting. |
| P04 refusal test | You ship safety behaviour, not just capability. |
| P05 eval gate in CI | **The differentiator.** You can answer "how do you know it got worse?" |
| P06 deployed demo | You finish things and can operate them. |
| P07 MCP + sandbox | You build for the agent era without creating a liability. |
| P08 50-request failure report | You have production instincts. |
| P09 shootout | You evaluate tools instead of adopting them. |
| P10 fine-tune verdict | You know the difference between knowledge and behaviour. |
| P11 deflection numbers | You think in business outcomes, not tokens. |
| P12 public take-homes | You perform under time pressure, in public. |

---

## Stack ($0)

| Layer | Choice |
| --- | --- |
| Runtime | Python 3.12 + `uv` |
| Quality | `ruff`, `mypy --strict`, `pytest`, pre-commit, GitHub Actions |
| API | FastAPI, Pydantic v2, SSE streaming |
| Generation | Ollama `qwen3:4b` (8b if ≥16 GB RAM); Groq / Google AI Studio / OpenRouter free tiers behind one interface |
| Embeddings | `bge-m3` (multilingual, CPU) or `nomic-embed-text` |
| Rerank | `ms-marco-MiniLM-L-6-v2` cross-encoder, CPU |
| Vector store | Qdrant (Docker; embedded mode in CI) |
| Tracing | Arize Phoenix locally |
| Evals | Own harness + `ragas` metrics + `promptfoo` for prompt diffing |
| Deploy | Hugging Face Spaces (free CPU Docker) |
| Fine-tuning | Free Colab T4 / Kaggle GPU, QLoRA on a 0.6B–1.7B model |

**$0 consequences, accepted up front:**

- Judge model is local and small → golden set capped at ~100 items, full eval run
  15–30 minutes, nightly rather than on every push.
- Free-tier rate limits are a design constraint, not an excuse: the P02 abstraction
  and fallback chain exist because of them.
- No paid hosting → one public demo instance, no SLA, cold starts documented.

---

## Anti-patterns

1. **Portfolio sprawl.** Five half-finished projects, none with evals. One flagship.
2. **Framework tourism.** No LangChain/LangGraph until month 11, and only to compare.
3. **Fine-tuning before evals.** Month 12 is a verdict, not a rescue.
4. **"It looks good."** A quality claim without a metric is a hypothesis.
5. **Tutorial hours.** A course video is not a build session. It can be review time.
6. **Publishing collapse.** Two silent months undo six months of credibility.
7. **Infrastructure cosplay.** No Kubernetes, no queues, no microservices, no auth
   system. One app, one store, one compose file.
8. **Chasing model releases.** Pin models per month. Upgrade only when the harness
   proves the upgrade.
9. **Interview cramming.** Prep is weekly from month 1 precisely so month 16 is not
   a panic.

## What to ignore, deliberately

- MLOps platforms, feature stores, Kubeflow, Ray, vLLM tuning.
- Training or pretraining anything larger than 1.7B parameters.
- Multi-agent orchestration as a product thesis.
- Certifications and course completions as signals.
- LeetCode beyond arrays/strings/hash/two-pointers/stacks/queues/trees/heaps/graph
  basics. No DP grind.
- Localization/multilingual as a headline feature (keep it as a retrieval asset).

---

## Status

| Month | Spec | Status | Demo |
| --- | --- | --- | --- |
| 1 | P01 | Planned | — |
| 2 | P02 | Planned | — |
| 3 | P03 | Planned | — |
| 4 | P04 | Planned | — |
| 5 | P05 | Planned | — |
| 6 | P05 | Planned | — |
| 7 | P06 | Planned | — |
| 8 | P07 | Planned | — |
| 9 | P07 | Planned | — |
| 10 | P08 | Planned | — |
| 11 | P09 | Planned | — |
| 12 | P10 | Planned | — |
| 13 | P11 | Planned | — |
| 14 | P12 | Planned | — |
| 15 | P12 | Planned | — |
| 16 | P12 | Planned | — |
| 17 | P12 | Planned | — |
| 18 | — | Buffer | — |

Update a row only when the month's log has hours, numbers, and a published link.
