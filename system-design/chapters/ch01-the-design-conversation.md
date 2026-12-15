# Ch 01 · The design conversation

> Part 0 · Method · ~90 min · No prerequisites

## Why this matters

A design conversation is not a knowledge test. It is a demonstration that you can
turn an ambiguous request into a bounded problem, make decisions with visible
reasoning, and stay calm when something breaks. The knowledge is table stakes; the
*structure* is what gets scored.

Most people fail here not by knowing too little but by answering the wrong question
— designing a system nobody asked for.

## The model

### The arc

| Block | Time (45 min) | Output |
|---|---|---|
| Scope | 5 min | Who the users are, the 3–5 core actions, what is out of scope |
| Constraints | 5 min | Scale, latency, consistency, availability, cost, compliance |
| API | 5 min | 3–5 endpoints — this exposes the read/write mix early |
| Data model | 5 min | Entities, keys, access patterns, one storage choice |
| High-level | 10 min | One diagram: client → edge → service → data → async |
| Deep dive | 10 min | One component, to the bottom |
| Failure + trade-offs | 5 min | What breaks, what you gave up, what you would monitor |

The deep dive is the differentiator. Five shallow components lose to one component
you understand completely.

### What is actually being scored

1. **Structure** — do you have a repeatable process, or do you improvise?
2. **Requirements discipline** — did you bound the problem before solving it?
3. **Depth** — can you go three levels down on demand?
4. **Failure awareness** — do you know how your design dies?
5. **Communication** — can you be interrupted, corrected, and still coherent?
6. **Grace under correction** — do you defend with evidence or collapse?

### The answer shape

Every claim should have this shape:

> **mechanism → number → failure → decision rule**

Example: "Async replication keeps write latency at one local commit — about 1 ms
instead of 1–2 ms plus a cross-AZ RTT. The cost is that a leader failure loses the
un-replicated tail, typically under a second but unbounded under load. For a like
counter that's fine; for a payment it isn't, so I'd use synchronous commit there."

### The API-first move

Write the endpoints before the diagram. It forces you to confront:

- the read/write ratio (how many GETs per POST),
- the access pattern (single-item vs list vs aggregate),
- the data shape (what a response actually contains),
- the auth boundary (what belongs to whom).

A diagram drawn before the API is usually a diagram of technologies, not of a
system.

## Numbers to hold

- 45 min ≈ 5 / 5 / 5 / 5 / 10 / 10 / 5.
- One deep dive beats five overviews.
- 3–5 core actions. More than five means you have not scoped.
- Three numbers minimum: QPS, storage, latency budget.

## Trade-offs

| Decision | Choose the first when | Choose the second when |
|---|---|---|
| Breadth first, then depth | Unfamiliar domain; you need the interviewer to steer | You know the domain and can pick the hard part yourself |
| Perfect design | It is a learning exercise | It is an interview or a real review — ship the defensible one |
| Design for stated scale | The prompt gives numbers | Never assume 100× "to be safe" |

## Traps

- **Jumping to components.** "We'll use Kafka and Redis" before knowing the workload.
- **Designing for the wrong scale.** 100M users when the prompt says 10k.
- **No clarifying questions.** It reads as arrogance, and it produces the wrong system.
- **Unlabelled arrows.** A box diagram with no indication of sync/async, protocol, or
  direction is decoration.
- **Treating it as a quiz.** There is no single right answer; there is a defended one.
- **Ignoring the interviewer's hint.** When they ask "what happens if the DB dies,"
  that is the deep dive they want.

## Build

Write a one-page design doc for a feature you use daily — a parking app, food
delivery, a calendar. Include: requirements (3–5 actions), one diagram with labelled
arrows, three numbers, two trade-offs, and one failure mode. Then get it grilled.

---

## Grill bank

### Round 1 · Recall

**1. What are the seven blocks of a design conversation, in order?**

<details><summary>Answer</summary>

Scope → constraints → API → data model → high-level design → deep dive → failure
and trade-offs. The order matters because each block constrains the next: the API
exposes the read/write mix, which determines the data model, which determines the
storage choice.
</details>

**2. What is the "one diagram, three numbers, two trade-offs" rule?**

<details><summary>Answer</summary>

Any design answer should fit on one diagram, be justified by at least three
quantified numbers (throughput, storage, latency), and name two explicit trade-offs
you accepted. It is a forcing function against hand-waving: if you cannot produce
three numbers, you have not understood the workload.
</details>

**3. Why write the API before the architecture diagram?**

<details><summary>Answer</summary>

The API exposes the access pattern — read/write ratio, response shape, aggregation
needs, auth boundary — which is what actually determines the architecture. Drawing
boxes first tends to produce a diagram of technologies rather than a system shaped
by its workload.
</details>

**4. What does "scope" mean, concretely?**

<details><summary>Answer</summary>

Naming the users, the 3–5 core actions, and — explicitly — what is out of scope.
A scope statement is testable: given a feature request, you can say "in" or "out"
without arguing. "It's like Twitter but better" is not a scope.
</details>

**5. Which block do you protect when time runs short, and why?**

<details><summary>Answer</summary>

The deep dive. Breadth is cheap to demonstrate and easy to fake; depth is the only
signal of real understanding. If you must cut, cut the high-level breadth and take
one component to the bottom.
</details>

### Round 2 · Apply

**6. You have 20 minutes instead of 45. What do you keep?**

<details><summary>Answer</summary>

Scope (3), constraints (2), API (3), one diagram (5), one deep dive (5), trade-offs
(2). Drop the separate data-model block and fold it into the API. The deep dive
survives because it is the only part that cannot be inferred from the diagram.
</details>

**7. The interviewer says "design Instagram" with no other context. What are your first three questions?**

<details><summary>Answer</summary>

Something like: (1) Which core actions — post, follow, feed, stories, DMs? (2) What
scale — DAU, and is it read-heavy? (3) What consistency does the feed need — is a
few seconds of staleness acceptable? Each question collapses the design space:
the first bounds features, the second bounds architecture, the third bounds the
replication model.
</details>

**8. Sketch the first 10 minutes of a design for "a URL shortener" as a script.**

<details><summary>Answer</summary>

"Who creates links — humans or machines? What's the expected volume? Do links
expire? Do you need click analytics? Custom aliases?" Then: API — `POST /links`,
`GET /{code}`, `DELETE /links/{code}`. Read/write ratio is ~100:1, so the read path
is the design. Then the estimate: 100M links/day → ~1.2k writes/s, ~120k reads/s.
That immediately says: cache the hot links, keep the mapping in a KV store, make the
redirect path allocation-free.
</details>

### Round 3 · Break

**9. Mid-design, the interviewer says "that won't scale." What do you do?**

<details><summary>Answer</summary>

Ask which axis: throughput, storage, or latency — and at what number. "Won't scale"
is not a failure signal; it is a request for the constraint. Then either show the
arithmetic that says it does scale, or name the specific bottleneck and the fix.
Do not abandon the design; locate the limit.
</details>

**10. You realise 15 minutes in that you misread a requirement. Now what?**

<details><summary>Answer</summary>

Say so immediately, state the corrected requirement, and state what changes. "I
assumed reads were 100:1; if it's write-heavy, the cache-first design is wrong and
I'd shard the write path instead." Recovering cleanly from a wrong turn scores
higher than never making one — it demonstrates you can be corrected.
</details>

**11. Your design has no failure story. The interviewer asks "what happens when the database dies?" You have 30 seconds. What do you say?**

<details><summary>Answer</summary>

Name the blast radius, the detection, and the degraded mode in that order: "All
writes fail; reads continue from replicas with bounded staleness. Detection is a
health check plus error-rate alert within ~30 s. Degraded mode is read-only with a
banner; recovery is failover to a replica, losing the async tail. The number that
matters is the RPO — how many seconds of writes we lose."
</details>

### Round 4 · Defend

**12. "Why did you spend ten minutes on one component instead of covering the whole system?"**

<details><summary>Answer</summary>

Because breadth is inferable from the diagram and depth is not. A candidate who
covers eight components at one level has demonstrated reading; a candidate who takes
one to the bottom has demonstrated understanding, including the failure modes and
the numbers. I chose the component where the design is most likely to break.
</details>

**13. "You didn't mention monitoring. Isn't that a gap?"**

<details><summary>Answer</summary>

It is a scope decision, not an oversight: monitoring is a cross-cutting concern that
deserves its own deep dive, and I chose the data path instead. If you want, I can
swap — the three signals I'd watch here are error rate, p99 latency, and replication
lag, because those are the three ways this design fails.
</details>
