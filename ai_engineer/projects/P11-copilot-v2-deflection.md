# P11 · Support Copilot v2 — deflection

**Month:** 13 · **Stage:** E · **Build hours:** ~24 · **Prereqs:** P08, P10

## Goal

Move from "answers questions" to "resolves tickets": classify intent, route or
escalate, learn from feedback, and publish a deflection scorecard with a defined
metric.

## Why

This is the month that changes how you talk about the product. "A RAG chatbot" is a
portfolio item. "A system that resolves 32% of tier-1 tickets at $0.004 per
resolution" is a business outcome. Remote US/EU product roles hire for the second
sentence.

## Build

1. **Define the metric.** Containment/deflection rate: share of incoming tickets
   resolved without human escalation, with a written rule for what counts as
   resolved. Ambiguity here is how vendors cheat; you will not.
2. **Classification.** Ticket → intent (how-to, bug, billing, account, feature
   request, out-of-scope) with confidence. Small model, structured output, and a
   labelled sample of 200 tickets (synthesised from the corpus + your own questions
   if you have no real tickets — say so explicitly).
3. **Routing and escalation.** Confidence thresholds per intent: answer, answer with
   a caveat, or escalate with a summary. Escalation produces a handoff note a human
   can act on in 10 seconds.
4. **Feedback loop.** A thumbs-up/down capture that writes to a local store, plus a
   weekly job that surfaces disagreements for review. No auto-training on thumbs —
   write one paragraph on why that is a trap at this scale.
5. **Scorecard.** A script that runs a simulated ticket stream (sampled from your
   golden set + synthetic tickets) and reports: containment rate, escalation
   precision, cost per resolution, p95 time-to-resolution, human-review load.
6. **Dashboard.** One static page or `/stats` extension: containment trend, cost,
   escalation reasons. Screenshot for the post.
7. **README update.** Lead with the scorecard, not the architecture. Add a "what
   this number does not mean" section — credibility through limits.

## Deliverable

```
support-copilot/src/support_copilot/
  triage/classify.py, routing.py, escalation.py
  feedback/store.py, review.py
  scorecard/simulate.py, report.py
docs/scorecard.md
tests/triage/, tests/scorecard/
```

## Done when

- [ ] Containment rate, escalation precision, and cost per resolution are computed
      by a repeatable script, not a spreadsheet.
- [ ] Classification F1 measured on the 200-ticket sample.
- [ ] Escalation produces a handoff note, tested.
- [ ] Feedback capture works end to end and the review job lists disagreements.
- [ ] README leads with the scorecard and states its limitations.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Containment rate | The headline business number |
| Escalation precision | Prevents "deflection" that annoys users |
| Classification F1 per intent | Where routing fails |
| Cost per resolution | The economic claim |
| p95 time to resolution | The experience claim |
| Human-review load, tickets/week | The hidden cost of the feedback loop |

## Demo + post

Post: **"From answer bot to deflection engine."** Define the metric, show the
scorecard, then the section vendors omit: what the number does not include.

## Cut lines

Drop the dashboard page (screenshot `/stats` instead). Drop the review job if
needed. Never drop the metric definition or the limitations section — they are the
differentiator.

## Resources

`../resources.md` → Month 13.
