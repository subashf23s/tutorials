# Chapters

One file per chapter. Each is a self-contained lesson: the model, the numbers, the
trade-offs, the traps, a build task, and a grill bank with answer keys.

The syllabus lives in [`../plan.md`](../plan.md). This folder is the teaching
material. Start at ch01 and go in order — chapters 01–13 are the spine.

## Assumptions

These chapters assume:

- **You already write production code.** APIs, SQL, a cache, a background job. You
  have debugged something at 2 a.m.
- **You have used a cloud, not operated a distributed system.** You know what a
  load balancer is; you have not had to reason about split-brain.
- **You want judgment, not trivia.** Every chapter ends in a decision you must
  defend, not a fact you must recall.
- **90 minutes per chapter, 2 per week.** ~4.5 months for the spine, ~9 for the
  whole thing. Slower is fine; skipping is not.
- **Vendor-neutral.** Examples use Postgres, Redis, Kafka, S3 generically. The
  decision matters; the logo does not.
- **No formal proofs.** Consensus and consistency are explained operationally: what
  breaks, what the quorum buys, what it costs in latency.

If your background differs — say, you have operated Kafka but never written SQL —
the ordering still works; just spend less time on the chapters you can already
defend. The grill will tell you.

## How to read a chapter

1. Read the lesson once, without stopping.
2. Close it. Design the thing from memory in 15 minutes.
3. Re-read. Note every place your version differed.
4. Do the build task.
5. Answer the grill bank **before** opening the answer keys.

## Index

| # | Chapter | Part |
|---|---|---|
| 01 | [The design conversation](./ch01-the-design-conversation.md) | 0 · Method |
| 02 | [Requirements and estimation](./ch02-requirements-and-estimation.md) | 0 · Method |
| 03 | [SLOs, latency, error budgets](./ch03-slos-latency-error-budgets.md) | 0 · Method |
| 04 | [Scaling and the stateless tier](./ch04-scaling-and-statelessness.md) | 1 · Foundations |
| 05 | [Networking for designers](./ch05-networking.md) | 1 · Foundations |
| 06 | [Caching](./ch06-caching.md) | 1 · Foundations |
| 07 | [Data modelling and datastores](./ch07-data-modelling.md) | 1 · Foundations |
| 08 | [Storage engines](./ch08-storage-engines.md) | 1 · Foundations |
| 09 | [Replication](./ch09-replication.md) | 2 · Distributed data |
| 10 | [Partitioning and sharding](./ch10-partitioning.md) | 2 · Distributed data |
| 11 | [Transactions and isolation](./ch11-transactions.md) | 2 · Distributed data |
| 12 | [Consistency and consensus](./ch12-consistency-consensus.md) | 2 · Distributed data |
| 13 | [Messaging and streaming](./ch13-messaging-streaming.md) | 2 · Distributed data |
| 14 | [API design](./ch14-api-design.md) | 3 · Interfaces |
| 15 | [Rate limiting and load shedding](./ch15-rate-limiting.md) | 3 · Interfaces |
| 16 | [Identity and authorisation](./ch16-identity-authz.md) | 3 · Interfaces |
| 17 | [Search and recommendations](./ch17-search.md) | 3 · Interfaces |
| 18 | [Resilience patterns](./ch18-resilience.md) | 4 · Reliability |
| 19 | [Observability and incidents](./ch19-observability.md) | 4 · Reliability |
| 20 | [Deployment and releases](./ch20-deployment.md) | 4 · Reliability |
| 21 | [Capacity, cost, disaster recovery](./ch21-capacity-cost-dr.md) | 4 · Reliability |
| 22 | [IDs, counters, coordination](./ch22-ids-counters.md) | 5 · Building blocks |
| 23 | [Fan-out and feeds](./ch23-fanout-feeds.md) | 5 · Building blocks |
| 24 | [Geospatial and proximity](./ch24-geospatial.md) | 5 · Building blocks |
| 25 | [Analytics and pipelines](./ch25-analytics-pipelines.md) | 5 · Building blocks |
| 26 | [AI and LLM systems](./ch26-ai-systems.md) | 5 · Building blocks |
| 27 | [URL shortener](./ch27-url-shortener.md) | 6 · Case studies |
| 28 | [Rate limiter as a service](./ch28-rate-limiter-service.md) | 6 · Case studies |
| 29 | [News feed](./ch29-news-feed.md) | 6 · Case studies |
| 30 | [Chat and presence](./ch30-chat-presence.md) | 6 · Case studies |
| 31 | [Video platform](./ch31-video-platform.md) | 6 · Case studies |
| 32 | [Ride-hailing](./ch32-ride-hailing.md) | 6 · Case studies |
| 33 | [Payments and booking](./ch33-payments-booking.md) | 6 · Case studies |
| 34 | [Search and typeahead](./ch34-search-typeahead.md) | 6 · Case studies |
| 35 | [Architecture at org scale](./ch35-org-scale.md) | 7 · Mastery |
| 36 | [Professional judgment](./ch36-judgment.md) | 7 · Mastery |

## Answer-key discipline

Every grill question has a collapsible answer. Write your answer first, in full,
then open it. The value is in the diff — not in reading a correct answer and
feeling like you knew it.
