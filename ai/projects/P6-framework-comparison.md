# P6 · Framework comparison

**Status:** Planned · **Sessions:** 8–12 · **Type:** Elective

## Goal

Rebuild one real flow — retrieve, reason, call a tool, stop on budget — four times:
LangGraph, CrewAI, Google ADK, AutoGen. Then write the tradeoff table with measured
numbers and a clear "when to use what" verdict.

## Why

Your `../../youtube_notes/ai/ai-plan-2027.md` treats this stack as the curriculum.
It is not — it is a set of interchangeable clients for the same concepts. Building
the flow raw in P5 first means this phase is *evaluation*, not *dependence*. That
distinction is exactly what interviewers probe.

## Build

1. **Fix the spec.** One flow, one task, one corpus slice: answer a multi-hop
   question, call `search` then `fetch_doc`, produce a cited answer, stop at
   8 steps. Identical inputs and success criteria across all four.
2. **Baseline.** Your P5 raw implementation, re-run through the P4 harness. This is
   the control — without it the comparison is meaningless.
3. **LangGraph.** State machine, checkpointing, `interrupt` for approval. Note how
   much of your P5 loop it deletes and how much it hides.
4. **CrewAI.** Role/task delegation. Note where the role abstraction helps (multi-
   persona review) and where it obscures control flow (budgets, stop reasons).
5. **Google ADK.** Session/state model, tool definitions, eval hooks.
6. **AutoGen.** Multi-agent conversation. Add one second agent (a critic) to make
   the comparison fair to its model.
7. **Measure.** For each: LOC, dependency count, cold-start time, p50 latency,
   tokens per task, debuggability (can you see the exact tool args in a trace?),
   failure behaviour when a tool 500s, and version of your P4 scorecard.
8. **Verdict.** A table plus one paragraph per framework and one "default choice"
   recommendation for a small team in 2026.

## Deliverable

```
framework-compare/
  spec.md              # the frozen task definition
  raw/                 # P5 baseline (imported, not copied wholesale)
  langgraph/
  crewai/
  adk/
  autogen/
  RESULTS.md           # table + verdicts
  compare.py           # runs all four through the same eval harness
```

## Done when

- [ ] All four implementations pass the same golden subset (e.g. 20 items).
- [ ] `RESULTS.md` table has every metric for every framework, no blanks.
- [ ] One documented failure per framework, with the error and the workaround.
- [ ] A stated default recommendation with a reason a teammate could act on.
- [ ] Blog published.

## Numbers to record

| Metric | Why |
| --- | --- |
| LOC excluding vendored boilerplate | The honest abstraction cost |
| p50 latency, tokens/task | Framework overhead, measured |
| Trace visibility (tool args visible y/n) | The debuggability claim |
| Behaviour on tool 500 | Reliability difference, not opinion |
| P4 scorecard delta vs raw | Does the abstraction improve quality? Usually no. |

## Blog angle

"I rebuilt the same agent four times so you don't have to." Publish the table, then
the uncomfortable finding: quality was identical across all five implementations
and only operability differed.

## Kill criteria

Google ADK and AutoGen are droppable; LangGraph and CrewAI are not (they are the
two you are most likely to be asked about). Two frameworks is a valid phase.

## Resources

See `../resources.md` → P6.
