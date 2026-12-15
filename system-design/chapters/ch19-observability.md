# Ch 19 · Observability and incident response

> Part 4 · Reliability · ~90 min · Prereq: ch03, ch18

## Why this matters

You cannot operate what you cannot see. The difference between a 5-minute incident and
a 2-hour one is almost never the fix — it is how long it took to find the cause. And
the difference between a good and a bad postmortem is whether the system learns or just
gets a new runbook nobody reads.

Observability is a design property: you decide what to instrument before you need it.

## The model

### The three pillars

| Signal | Strength | Weakness | Cost driver |
|---|---|---|---|
| Metrics | Cheap aggregates, alerting, trends | No detail, cardinality limits | Series count |
| Logs | Detail, context, arbitrary queries | Expensive at volume, slow | Volume |
| Traces | Causality across services | Sampling, storage | Span count |

Use all three, for different questions. Metrics tell you *that* something is wrong;
traces tell you *where*; logs tell you *why*.

### Golden signals / RED / USE

- **Golden signals**: latency, traffic, errors, saturation.
- **RED** (services): Rate, Errors, Duration.
- **USE** (resources): Utilisation, Saturation, Errors.

Pick one framework per layer and be consistent.

### Metrics done right

- **Counters** (monotonic), **gauges** (current value), **histograms** (distribution).
- **Percentiles from histograms**, never from averages.
- **Cardinality is the cost**: every unique label combination is a time series. A
  `user_id` label will destroy your monitoring bill.
- **Exemplars** link a metric spike to a specific trace.

### Structured logging

```json
{"ts":"...","level":"error","service":"orders","trace_id":"...","order_id":"...","msg":"..."}
```

- Correlation IDs propagated across services and async boundaries.
- Log levels used consistently; `debug` off in production by default.
- Sampling for high-volume paths; retention tiers for cost.
- **Never log secrets or PII.**

### Distributed tracing

- A **trace** is a tree of **spans**; each span has a service, operation, duration, and
  parent.
- **Context propagation** is the hard part — it must cross HTTP, gRPC, queues, and
  background jobs.
- **Head sampling** decides at the start (cheap, may miss rare errors).
- **Tail sampling** decides after the trace completes (keeps all errors, more infra).

### SLO-based alerting

Alert on **symptoms**, not causes:

- Bad: "CPU > 80%" — a cause that may not affect users.
- Good: "error budget burn rate > 14.4× over 1 h" — a symptom of user impact.

Two windows: a fast burn (1 h, high threshold) for pages, a slow burn (6 h, lower
threshold) for tickets. This is the only alerting model that stays quiet when nothing
is wrong.

### Dashboards

A dashboard should answer one question. Start from the user-visible SLI, then drill:
service → endpoint → dependency → resource. If a panel does not lead to an action,
delete it.

### Incident response

| Role | Responsibility |
|---|---|
| Incident commander | Owns the response, decides, communicates |
| Comms lead | Updates status page and stakeholders |
| Ops lead | Executes the fix |

First three actions, always: **stop the bleeding** (roll back, shed load, fail over),
**communicate** (status page), **preserve evidence** (logs, metrics snapshots).

### Postmortems

- Timeline of events, with timestamps.
- **Contributing factors**, not a single "root cause" — complex systems fail through
  combinations.
- What went well, what went badly.
- Action items with owners and dates, tracked to completion.
- **Blameless**: the goal is system change, not a person.

### On-call

- Paging policy: what pages, at what severity, with what runbook.
- Target < 2 pages per shift; more means the system or the alerts are wrong.
- Toil budget; escalate repeat pages into engineering work.
- Runbooks that have been *executed*, not just written.

## Numbers to hold

- Cardinality: 10k series fine, 10M is a bill.
- Trace sampling 1–10% typical; 100% on errors with tail sampling.
- Log retention: 7–30 days hot, 1 year cold.
- Burn rate 14.4× over 1 h = 2% of a 30-day budget.
- Alert target: < 2 pages per on-call shift.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Sampling | Cost | Completeness |
| Cardinality | Insight | Cost |
| More alerts | Coverage | Fatigue |
| Detailed logs | Debuggability | Cost, PII risk |

## Traps

- Alerting on CPU instead of user impact.
- Averages instead of percentiles.
- User ID as a metric label.
- Traces without context propagation.
- Postmortems that stop at "human error."
- Runbooks nobody has executed.

## Build

Instrument one service with OpenTelemetry: metrics, structured logs, and traces with
propagation across an async boundary. Define an SLO, a burn-rate alert, and one
dashboard. Inject a fault and diagnose it using only your telemetry — no shell access.

---

## Grill bank

### Round 1 · Recall

**1. Metrics vs logs vs traces — what is each bad at?**

<details><summary>Answer</summary>

Metrics: no per-request detail, and high cardinality is expensive. Logs: expensive at
volume, slow to query, and easy to fill with PII. Traces: sampled, so rare events may be
missing, and they show timing/causality but not full payloads. Each answers a different
question.
</details>

**2. Why do you need a histogram for p99?**

<details><summary>Answer</summary>

Because percentiles cannot be averaged or derived from a mean. A histogram (or summary)
records the distribution, so you can compute p50/p99/p999 and merge across instances.
Averaging per-instance averages gives a number that is not the average of anything
useful and hides the tail.
</details>

**3. What is the difference between head and tail sampling?**

<details><summary>Answer</summary>

Head sampling decides at trace start (e.g. 1%), so it is cheap and simple but may miss
the rare error traces you care about. Tail sampling buffers the whole trace and decides
at the end, so you can keep 100% of errors and slow traces while sampling the rest —
more infrastructure, much better signal.
</details>

**4. Why alert on burn rate instead of a threshold on the SLI?**

<details><summary>Answer</summary>

A threshold (e.g. error rate > 1%) fires on brief blips and stays silent on a slow bleed
that exhausts the budget over days. Burn rate measures how fast you are consuming the
error budget relative to the SLO, so it catches both fast outages and slow degradation,
with multi-window rules to control noise.
</details>

**5. What are the first three actions in an incident?**

<details><summary>Answer</summary>

Stop the bleeding (roll back, fail over, shed load), communicate (status page,
stakeholders), and preserve evidence (snapshot metrics/logs before they roll off). Then
diagnose. Fixing the root cause before stopping the bleeding is how a 10-minute incident
becomes an hour.
</details>

### Round 2 · Apply

**6. Design the metrics for a service and name the one alert you page on.**

<details><summary>Answer</summary>

RED per endpoint: request rate, error rate (by class), and a latency histogram; plus
saturation (in-flight requests, queue depth, CPU). The one page-worthy alert: error
budget burn rate > 14.4× over 1 h (or p99 latency above the SLO for 5 minutes). CPU is a
dashboard signal, not a page.
</details>

**7. A request is slow. How do you find the cause using all three signals?**

<details><summary>Answer</summary>

Metrics: the endpoint's p99 rose and the error rate is flat — so it is latency, not
failure; which dependency's latency rose? Traces: pick a slow trace via an exemplar, see
which span dominates. Logs: that span's logs show the specific query/argument. The
progression is metrics → trace → log, narrowing each time.
</details>

**8. Your monitoring bill is $200k/month. What do you cut first?**

<details><summary>Answer</summary>

High-cardinality metrics (user/request IDs as labels), verbose debug logs, and
full-fidelity traces on healthy paths. Replace with aggregated metrics, sampled logs,
and tail sampling that keeps errors. Keep the SLO alerts and the traces that explain
incidents — cut the data nobody queries.
</details>

**9. Write the first three actions for "database at 100% CPU."**

<details><summary>Answer</summary>

(1) Stop the bleeding: shed or queue write traffic, or fail over to a replica if it is
read-only load. (2) Communicate: status page, notify stakeholders. (3) Preserve evidence:
capture `pg_stat_activity`, slow query log, and metrics before they roll off. Then find
the query.
</details>

**10. Design context propagation across an async queue.**

<details><summary>Answer</summary>

Serialize the trace context (`traceparent`/`tracestate`) into message headers alongside
the payload; the consumer starts a new span as a child of the producer's span. Also
propagate the correlation ID for logs. Without this, the trace ends at the publish and
you cannot connect the consumer's work to the original request.
</details>

### Round 3 · Break

**11. Your alert fires 40 times a night and every one is benign. What do you change?**

<details><summary>Answer</summary>

Alert fatigue is a reliability bug: people stop responding. Fix by alerting on
user-visible SLO burn instead of causes, adding multi-window conditions, raising
thresholds to match the SLO, and deleting alerts with no action. Any alert that does not
require a human action should be a dashboard or a ticket.
</details>

**12. A postmortem concludes "engineer ran the wrong command." What is wrong with it?**

<details><summary>Answer</summary>

It stops at the person and skips the system: why was a destructive command one keystroke
away, why was there no confirmation or dry-run, why did the tooling allow it in
production, why did monitoring not catch it sooner? "Human error" is the start of the
analysis, not the end.
</details>

**13. Metrics show p99 is fine but users complain. What could be wrong?**

<details><summary>Answer</summary>

The measurement is wrong or incomplete: client-side latency (network, rendering) is not
in your server metric; a specific region or device class is bad but aggregated away; a
non-latency failure (wrong data, partial results) is what users see; or the metric is
sampled/averaged in a way that hides the tail.
</details>

### Round 4 · Defend

**14. "Why not log everything at debug? Storage is cheap."**

<details><summary>Answer</summary>

Storage is cheap; *querying* and *compliance* are not. High-volume logs cost real money
at scale, slow down incident queries, and are a PII liability. Sampling and structured,
purposeful logging give better signal. Debug logging in production is a data breach
waiting to happen.
</details>

**15. "We have dashboards — isn't that observability?"**

<details><summary>Answer</summary>

Dashboards are a view, not the capability. Observability is being able to ask new
questions about your system without shipping new code — which requires high-cardinality
events, traces with context, and the ability to correlate them. A wall of dashboards
answers yesterday's questions, not tonight's.
</details>
