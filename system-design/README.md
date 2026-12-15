# System Design

A 36-chapter, interview-and-production curriculum for becoming a *senior* system
designer. Not a list of technologies — a list of decisions, the numbers behind
them, and the failure modes that separate people who have read about Kafka from
people who have operated it.

The course is built to be studied **chapter by chapter**, and each chapter ends
with a grill: escalating questions that I ask you, not questions you read
passively. See [How a grill works](#how-a-grill-works).

## Read these in order

| File | What it is |
| --- | --- |
| [`plan.md`](./plan.md) | The curriculum: 36 chapters in 8 parts, each with topics, numbers, trade-offs, traps, grill questions, and a build task. |
| [`chapters/`](./chapters/) | **The lessons.** One file per chapter: the model, numbers, trade-offs, traps, a build task, and a grill bank with answer keys. Start at [`ch01`](./chapters/ch01-the-design-conversation.md). |
| [`numbers.md`](./numbers.md) | The memorisation sheet. Latency, throughput, availability, data sizes. A designer without numbers is a poet. |
| [`grill.md`](./grill.md) | The grilling protocol: session format, difficulty ladder, scoring rubric, how to answer well. |
| [`resources.md`](./resources.md) | Curated books, papers, blogs, and talks — per part, nothing decorative. |

## The shape

Eight parts, 36 chapters. Parts 0–2 are the spine: if you cannot do those cold,
case studies are theatre. Parts 3–5 are the building blocks that show up in every
design. Part 6 is where you prove it. Part 7 is what makes you *senior* rather
than *correct*.

| Part | Chapters | Theme | You can, after this |
| --- | --- | --- | --- |
| 0 | 01–03 | The method | Run a design conversation, estimate anything, argue about SLOs |
| 1 | 04–08 | Single-node foundations | Scale a stateless tier, cache correctly, pick a datastore, reason about storage engines |
| 2 | 09–13 | Distributed data | Replicate, shard, transact, reach consensus, build event pipelines |
| 3 | 14–17 | Interfaces & traffic | Design APIs, throttle abuse, secure identity, serve search |
| 4 | 18–21 | Reliability & operations | Survive failure, observe it, ship it safely, afford it |
| 5 | 22–26 | Building blocks | IDs, feeds, geo, analytics, and AI systems |
| 6 | 27–34 | Case studies | Defend eight full designs end to end |
| 7 | 35–36 | Mastery | Draw boundaries across teams, write the doc, know what not to build |

## How to study a chapter

One chapter = one sitting, ~90 minutes. The loop:

1. **Read the chapter** in [`chapters/`](./chapters/). Do not open a video yet.
2. **Write the design from memory** — API, data model, one diagram, three numbers,
   two trade-offs. Fifteen minutes, no references.
3. **Do the build task** at the end of the chapter.
4. **Answer the grill bank** before opening the answers. The diff is the lesson.
5. **Get grilled live.** Say `grill me on ch07`. I ask, you answer, I escalate
   until you break. The break point is the lesson.
6. **Log it** — one paragraph in `log/`: what you got wrong, the number you forgot,
   the trade-off you could not defend.

## How a grill works

A grill is a live, adversarial review of one chapter. It is not a quiz with a
score. It runs in four rounds:

| Round | What I ask | What it tests |
| --- | --- | --- |
| 1 · Recall | Definitions, numbers, defaults | Do you actually know it, or does it just sound familiar |
| 2 · Apply | "Design X with Y constraint" | Can you use it under pressure |
| 3 · Break | "Your cache dies. Now what?" | Do you know the failure modes |
| 4 · Defend | "Why not the other option?" | Can you argue a trade-off to a skeptical staff engineer |

Rules I hold you to:

- **No hand-waving.** "It scales" is not an answer. Scales how, to what, at what cost.
- **Numbers or silence.** If you estimate, show the arithmetic.
- **Name the failure.** Every component you add is a new way to fail. Say how.
- **One trade-off per decision.** A decision without a cost is a guess.

You can request intensity: `grill me easy on ch12` (recall only) up to
`grill me brutal on ch12` (all four rounds, no hints, follow-ups on every answer).

## Progress

Copy this into your own notes and keep it honest. "Read" is not "can defend."

| Part | Chapters | Read | Can design unaided | Grilled clean |
| --- | --- | --- | --- | --- |
| 0 · Method | 01–03 | ☐ | ☐ | ☐ |
| 1 · Foundations | 04–08 | ☐ | ☐ | ☐ |
| 2 · Distributed data | 09–13 | ☐ | ☐ | ☐ |
| 3 · Interfaces | 14–17 | ☐ | ☐ | ☐ |
| 4 · Reliability | 18–21 | ☐ | ☐ | ☐ |
| 5 · Building blocks | 22–26 | ☐ | ☐ | ☐ |
| 6 · Case studies | 27–34 | ☐ | ☐ | ☐ |
| 7 · Mastery | 35–36 | ☐ | ☐ | ☐ |

## What this course deliberately excludes

- **No framework tours.** Kubernetes manifests, Terraform modules, and vendor
  consoles are learned on the job. This course teaches the decisions those tools
  encode.
- **No formal proofs.** Consensus safety is explained operationally: what breaks,
  what the quorum buys you, what it costs in latency.
- **No trivia.** "What is a Bloom filter" is not a chapter. "When does a Bloom
  filter save you money and when does it cost you a correctness bug" is.

## Folder layout

```
system-design/
├── README.md        # this file — orientation and the study loop
├── plan.md          # the 36-chapter curriculum (the source of truth)
├── numbers.md       # the memorisation sheet
├── grill.md         # grilling protocol and rubric
├── resources.md     # curated reading, part by part
└── log/             # your build logs, one per chapter (you create these)
```
