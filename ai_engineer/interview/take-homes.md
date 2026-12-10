# Take-homes

Remote LLM product roles increasingly skip whiteboard algorithms and hand you a
repo-sized task with a deadline. Three simulations, spread across the roadmap, plus
the traps that quietly fail candidates.

## The three simulations

| # | When | Format | Task |
| --- | --- | --- | --- |
| 1 | Month 6 | 4 hours, timed | Given 200 support tickets and a docs folder, build retrieval + an answer endpoint with citations. Ship tests and a README. |
| 2 | Month 14 | 8 hours, one day | Given a broken toy agent repo, fix the loop, add budgets and one eval, write a 1-page design note. |
| 3 | Month 15 | Weekend | Given a product brief, build the smallest defensible service with an eval harness and a cost estimate. Deploy it. |

Publish each one: repo + writeup + the timebox you actually hit. Companies Google
candidates; a public take-home is also a portfolio piece.

## What they are actually grading

| Signal | Weight | How it shows up |
| --- | --- | --- |
| Does it run? | High | One command, documented, from a clean clone |
| Tests and evals | High | Any test at all; ideally one quality metric |
| Judgement about scope | High | What you left out, and why, in the README |
| Code quality | Medium | Types, structure, error handling, no dead code |
| Communication | Medium | README a stranger can follow in five minutes |
| Polish | Low | A demo UI will not save a broken eval |
| Cleverness | Low | Usually a liability under a deadline |

## The traps

1. **Scope creep.** They asked for retrieval + citations; you built auth and a
   dashboard. Ship the asked-for thing, list the rest under "next".
2. **No README.** Unreadable repos score zero regardless of code quality.
3. **No test at all.** Even one golden-set test signals "I measure things".
4. **Hidden setup.** Hardcoded API keys, missing `.env.example`, a model that must
   be pulled manually, undocumented corpus path.
5. **Silent failure.** Endpoint returns 200 with an empty answer. Return a typed
   error and a refusal.
6. **Ignoring the rubric they sent.** If they list criteria, address each one in the
   README, in order.
7. **Overtime.** Taking 20 hours for an 8-hour task reads as poor estimation, not
   dedication. Stop at the timebox and write what you would do next.

## Submission template

```markdown
# <task>

## What I built
Two sentences. What it does, what it does not.

## Run it
    docker compose up
    ...

## Decisions
- Chunking: X because Y
- Model: X because cost/latency
- What I cut: auth, UI, multi-tenant — out of scope for 8 hours

## Measurements
| Metric | Value |
| recall@5 | 0.xx |
| p95 latency | xxx ms |
| cost per 1k queries | $0.xxx |

## If I had another day
Three bullets, ordered by impact.
```

## Practice rules

- **Timebox strictly.** Set a timer; stop when it rings, even mid-feature.
- **Start with the README.** Write the run instructions first; it forces a simple
  design.
- **One eval, not a suite.** A single golden-set check is enough to differentiate.
- **Commit in stages.** Reviewers read history; a single 8-hour blob looks generated.
- **Record the session.** Month 14 is also a demo: speed-run take-home, in public.
