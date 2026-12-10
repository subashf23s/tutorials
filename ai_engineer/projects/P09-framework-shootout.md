# P09 · Framework shootout

**Month:** 11 · **Stage:** D · **Build hours:** ~24 · **Prereqs:** P07

## Goal

Rebuild the month-9 agent flow twice — LangGraph and CrewAI — and publish a measured
comparison against your raw implementation. Frameworks are evaluated here, never
adopted by default.

## Why

Interviewers ask "why did you not use LangChain?" A candidate who has measured the
tradeoff answers in one sentence. A candidate who has only used it cannot. This month
converts a common vulnerability into a differentiator, and costs four weeks rather
than the two years of framework churn the default path would.

## Build

1. **Freeze the task.** One task, one corpus slice, one success test: answer a
   multi-hop question, call `search` then `fetch_doc`, produce a cited answer, stop
   within 8 steps. Identical input and criteria for all three implementations.
2. **Baseline.** Re-run the raw P07 agent through the P05 harness on the same 20
   golden items. This is the control row; without it the comparison is marketing.
3. **LangGraph.** State machine with checkpointing and an `interrupt` for the ticket
   approval. Note what it deletes from your loop and what it hides (budgets, stop
   reasons, retry policy).
4. **CrewAI.** Role/task delegation with a researcher and a writer. Note where roles
   help (multi-persona review) and where they fight (deterministic budgets,
   observability).
5. **Measure.** LOC excluding config, dependency count, cold-start, p50 latency,
   tokens per task, trace visibility (can you see exact tool args?), behaviour on a
   tool 500, and the P05 scorecard delta.
6. **Verdict.** `RESULTS.md`: a table with no blanks, one paragraph per framework,
   and a default recommendation for a small team with a reason a teammate can act on.

## Deliverable

```
support-copilot/experiments/frameworks/
  spec.md                 # frozen task + success test
  raw/                    # points at P07 agent
  langgraph/
  crewai/
  RESULTS.md
  run_compare.py          # same harness, same goldens
```

## Done when

- [ ] All three pass the same 20 golden items.
- [ ] `RESULTS.md` has every metric for every implementation, no blanks.
- [ ] One documented failure per framework, with the error and the workaround.
- [ ] A stated default recommendation with a reason.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| LOC excluding vendored config | Honest abstraction cost |
| p50 latency, tokens/task | Framework overhead, measured |
| Trace visibility of tool args | The debuggability claim, in one boolean |
| Behaviour on tool 500 | Reliability difference, not opinion |
| P05 scorecard delta vs raw | Does the abstraction improve quality? Usually no. |

## Demo + post

Post: **"I rebuilt the same agent three times so you don't have to."** Publish the
table, then the uncomfortable finding: quality was identical across all three and
only operability differed.

## Cut lines

CrewAI is droppable; LangGraph is not (it is the one most likely asked about). Two
implementations is a complete phase.

## Resources

`../resources.md` → Month 11.
