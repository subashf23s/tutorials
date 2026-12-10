# AI Engineer Roadmap (v2)

An 18-month, project-gated roadmap to a **remote (US/EU) LLM / GenAI product
engineer** role. Python-primary. Zero budget. ~10 hours a week. One flagship
product, one public demo every month.

This folder supersedes `../ai/` for planning purposes. `../ai/` is left untouched as
history; nothing here depends on it.

## Profile this roadmap was built for

| Fact | Value |
| --- | --- |
| Target role | LLM / GenAI product engineer (RAG, agents, evals) |
| Market | Remote US/EU |
| Starting point | Strong TS/JS dev, shipped web apps and APIs, no AI, no public footprint |
| Language | Python-primary |
| Vertical | B2B SaaS support/docs |
| Flagship | Support Copilot — deflection system, not a chatbot |
| Budget | $0 (local models + free tiers) |
| Time | ~10 h/week, 12–18 month horizon |
| Accountability | Monthly public demo + post |
| Interview prep | 1.5 h/week from month 1 |

If any of those are wrong, fix them in `roadmap.md` → *Decisions*, not by quietly
working around them.

## Start here

1. Read [`roadmap.md`](./roadmap.md) once, end to end. It is the contract.
2. Open [`projects/P01-toolchain-and-jd-teardown.md`](./projects/P01-toolchain-and-jd-teardown.md).
3. Copy `log/TEMPLATE.md` to `log/M01-*.md` before your first session.

## The rules

1. **One month, one demo.** A month without a public artifact is a month that did
   not happen. The demo can be a failure report — it cannot be silence.
2. **Build gets 6 of the 10 hours, always.** Publishing and interview reps yield
   first in a bad week. The build block does not.
3. **Numbers before prose.** Every project spec lists metrics. If you cannot quote
   a number, the project is not done.
4. **One flagship, not five.** Labs exist to feed the Support Copilot. Anything
   that does not feed it or the blog is a hobby, not part of this roadmap.
5. **Cut scope, not measurement.** Behind schedule? Drop a feature. Never drop the
   eval.
6. **Checkpoints are real.** Month 6, 12, and 15 have pass/fail criteria. Failing
   one triggers a documented pivot, not more effort in the same direction.

## Layout

```
ai_engineer/
├── README.md              # this file
├── roadmap.md             # 18-month spine: decisions, stages, gates, checkpoints
├── resources.md           # curated reading, phase-mapped, plus an ignore list
├── log/TEMPLATE.md        # monthly build log: hours, numbers, failures
├── demos/TEMPLATE.md      # monthly demo + post checklist
├── interview/             # weekly reps and quarterly mocks
│   ├── README.md
│   ├── ai-system-design.md
│   ├── take-homes.md
│   ├── coding.md
│   └── behavioral.md
└── projects/              # one spec per month-group
    ├── P01 … P12
```

Code does **not** live here. The flagship is its own repo (`support-copilot`), labs
are throwaway repos or scratch folders. This folder holds the plan and the record.

## What this roadmap is not

- Not a certification path.
- Not a framework tour. Frameworks appear once, in month 11, as an evaluation.
- Not an ML research path. No backprop derivations, no training frontier models.
- Not a LeetCode grind. One problem a week, arrays to trees, no DP.
- Not a guarantee. It is 18 months of deliberate practice with measurement, aimed
  at the hardest hiring market available to you.
