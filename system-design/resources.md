# Resources

Curated for this curriculum only. Every item earns its place by being usable in a
specific chapter. Reading is not progress — a resource counts when it changes a
design you wrote.

## The core four

If you only buy four things, buy these. They cover roughly chapters 04–21.

| Book | Use it for | Chapters |
| --- | --- | --- |
| **Designing Data-Intensive Applications** — Kleppmann | The canonical text on replication, partitioning, transactions, consistency, batch/stream. Read it twice. | 07–13, 25 |
| **System Design Interview Vol. 1 & 2** — Alex Xu | The interview format, worked case studies, diagrams you can copy the *structure* of. | 01, 27–34 |
| **Site Reliability Engineering** + **The SRE Workbook** — Google (free online) | SLOs, error budgets, toil, incident response, postmortems, capacity. | 03, 18–21 |
| **Database Internals** — Petrov | B-trees, LSM trees, WAL, compaction, distributed consensus implementation detail. | 08, 12 |

## Part 0 · The method (01–03)

- [`github.com/donnemartin/system-design-primer`](https://github.com/donnemartin/system-design-primer) — breadth map; use it as an index, not a teacher.
- [`bytebytego.com`](https://bytebytego.com/) — diagram vocabulary; the newsletter is the highest signal-per-minute.
- [`sre.google/sre-book/service-level-objectives/`](https://sre.google/sre-book/service-level-objectives/) — the SLO chapter. Read before you ever say "99.99%".
- [`sre.google/workbook/alerting-on-slos/`](https://sre.google/workbook/alerting-on-slos/) — burn-rate alerting, the only alerting model worth learning.
- [`aws.amazon.com/builders-library/`](https://aws.amazon.com/builders-library/) — timeouts, retries, backoff, caching. Short, opinionated, from operators.

## Part 1 · Single-node foundations (04–08)

- **DDIA** ch3 (storage engines), ch1 (reliability/scalability/maintainability).
- [`use-the-index-luke.com`](https://use-the-index-luke.com/) — indexing, explained better than any vendor doc. Read it before chapter 07.
- [`postgresql.org/docs/current/`](https://www.postgresql.org/docs/current/) — specifically `EXPLAIN`, MVCC, and `pg_stat_statements`.
- [`sqlite.org/arch.html`](https://www.sqlite.org/arch.html) — the best single-page explanation of a real storage engine.
- [`redis.io/docs/`](https://redis.io/docs/) — data structures and eviction policies; skip the tutorials, read the eviction and persistence pages.
- [`hpbn.co`](https://hpbn.co/) — *High Performance Browser Networking*. Free. HTTP/1.1 vs 2 vs 3, TLS, latency. Chapter 05.
- [`blog.cloudflare.com`](https://blog.cloudflare.com/) — CDN, anycast, TLS, and real incident writeups. Chapter 06.
- [`github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know`](https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know) — the canonical latency table.

## Part 2 · Distributed data (09–13)

- **DDIA** ch5–11 — the whole middle of the book. Non-negotiable.
- [`raft.github.io`](https://raft.github.io/) — the paper, the visualisation, and the dissertation. Read the visualisation first.
- [`thesecretlivesofdata.com/raft/`](https://thesecretlivesofdata.com/raft/) — 5-minute Raft animation. Best intuition-per-second on the internet.
- [`jepsen.io/analyses`](https://jepsen.io/analyses) — what actually breaks in real databases. Read two analyses; you will never trust a marketing page again.
- [`aphyr.com/posts/288-the-network-is-reliable`](https://aphyr.com/posts/288-the-network-is-reliable) — the post that made partitions mainstream.
- [`martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html`](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html) — why CAP is a bad lens. Read before chapter 12.
- [`kafka.apache.org/documentation/#design`](https://kafka.apache.org/documentation/#design) — the design section, not the quickstart. Chapter 13.
- [`microservices.io/patterns/data/saga.html`](https://microservices.io/patterns/data/saga.html) — saga and outbox patterns, briefly.
- [`debezium.io/documentation/`](https://debezium.io/documentation/) — CDC in practice. Chapter 13.

## Part 3 · Interfaces & traffic (14–17)

- [`google.aip.dev/`](https://google.aip.dev/) — API Improvement Proposals. The most concrete API design guidance that exists. Chapter 14.
- [`stripe.com/docs/api/idempotent_requests`](https://stripe.com/docs/api/idempotent_requests) — idempotency keys done properly.
- [`cloud.google.com/apis/design`](https://cloud.google.com/apis/design) — resource-oriented design, pagination, errors.
- [`grpc.io/docs/what-is-grpc/core-concepts/`](https://grpc.io/docs/what-is-grpc/core-concepts/) — streaming, deadlines, status codes.
- [`oauth.net/2/`](https://oauth.net/2/) and [`openid.net/connect/`](https://openid.net/connect/) — the specs, skimmed, plus any good flow diagram.
- [`owasp.org/www-project-api-security/`](https://owasp.org/www-project-api-security/) — API Top 10.
- [`elastic.co/guide/en/elasticsearch/reference/current/`](https://www.elastic.co/guide/en/elasticsearch/reference/current/) — mapping, analyzers, and the `_search` docs. Chapter 17.
- [`github.com/erikbern/ann-benchmarks`](https://github.com/erikbern/ann-benchmarks) — ANN recall/latency trade-offs, measured.

## Part 4 · Reliability & operations (18–21)

- **SRE Book** — chapters on handling overload, addressing cascading failures, managing incidents.
- [`aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/`](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) — read this before chapter 18.
- [`github.com/Netflix/Hystrix/wiki`](https://github.com/Netflix/Hystrix/wiki) — circuit breakers and bulkheads, from the source (archived but still the clearest explanation).
- [`sre.google/sre-book/postmortem-culture/`](https://sre.google/sre-book/postmortem-culture/) — blameless postmortems.
- [`opentelemetry.io/docs/concepts/`](https://opentelemetry.io/docs/concepts/) — traces, spans, context propagation.
- [`grafana.com/blog/`](https://grafana.com/blog/) — dashboards and observability in practice.
- [`martinfowler.com/articles/patterns-of-distributed-systems/`](https://martinfowler.com/articles/patterns-of-distributed-systems/) — 30+ named patterns: leader election, lease, quorum, idempotency, saga.
- [`principlesofchaos.org`](https://principlesofchaos.org/) — chaos engineering, briefly.

## Part 5 · Building blocks (22–26)

- [`github.com/twitter-archive/snowflake`](https://github.com/twitter-archive/snowflake) — the Snowflake ID design, in the original.
- [`github.com/segmentio/ksuid`](https://github.com/segmentio/ksuid) and [`github.com/ulid/spec`](https://github.com/ulid/spec) — sortable ID alternatives.
- [`github.com/google/s2geometry`](https://github.com/google/s2geometry) and [`h3geo.org`](https://h3geo.org/) — geospatial indexing. Chapter 24.
- [`databricks.com/glossary/lakehouse`](https://www.databricks.com/glossary/lakehouse) — lakehouse, read critically. Chapter 25.
- [`flink.apache.org/docs/stable/`](https://nightlies.apache.org/flink/flink-docs-stable/) — event time, watermarks, exactly-once.
- [`applied-llms.org`](https://applied-llms.org/) — *What We've Learned From a Year of Building with LLMs*. The best single read on production AI systems. Chapter 26.
- [`eugeneyan.com/writing/llm-patterns/`](https://eugeneyan.com/writing/llm-patterns/) — RAG, guardrails, evals as system patterns.
- [`vllm.ai`](https://docs.vllm.ai/) — continuous batching, PagedAttention, KV cache. Chapter 26.
- [`lilianweng.github.io`](https://lilianweng.github.io/) — long-form posts on retrieval, agents, and evaluation.

## Part 6 · Case studies (27–34)

Read *after* you have designed each one yourself. The value is in the diff.

- **System Design Interview Vol. 1 & 2** — URL shortener, web crawler, notification, news feed, chat, YouTube, Google Drive, proximity service, payment, ticket booking.
- [`github.com/donnemartin/system-design-primer#real-world-architectures`](https://github.com/donnemartin/system-design-primer#real-world-architectures) — links to published company architectures.
- [`highscalability.com`](http://highscalability.com/) — dated, but the pattern vocabulary is timeless.
- [`infoq.com/presentations/`](https://www.infoq.com/presentations/) — company talks with real numbers.
- [`engineering.fb.com`](https://engineering.fb.com/), [`netflixtechblog.com`](https://netflixtechblog.com/), [`blog.twitter.com/engineering`](https://blog.twitter.com/engineering), [`uber.com/blog/engineering/`](https://www.uber.com/blog/engineering/), [`stripe.com/blog/engineering`](https://stripe.com/blog/engineering) — first-party engineering blogs. Pick one system per case study.
- [`github.com/donnemartin/system-design-primer`](https://github.com/donnemartin/system-design-primer) — the solutions directory, for cross-checking.

## Part 7 · Mastery (35–36)

- [`staffeng.com`](https://staffeng.com/) — what senior/staff engineers actually do, including design reviews.
- [`martinfowler.com/articles/microservice-trade-offs.html`](https://martinfowler.com/articles/microservice-trade-offs.html) — when *not* to distribute.
- [`martinfowler.com/bliki/StranglerFigApplication.html`](https://martinfowler.com/bliki/StranglerFigApplication.html) — migration without a rewrite.
- [`increment.com/`](https://increment.com/) — deep issues on scaling, on-call, and architecture.
- [`danluu.com/`](https://danluu.com/) — performance and reliability essays with numbers. Especially "Computers are fast" and the latency ones.
- [`brooker.co.za/blog/`](https://brooker.co.za/blog/) — Marc Brooker on queues, retries, and distributed systems. The best operator's blog in the field.

## Explicitly skipped

- Certification courses and "system design in 4 hours" videos. They produce
  vocabulary, not judgment.
- Vendor quickstarts. You will learn Kubernetes when you operate it.
- LeetCode-style system design trivia ("how many bytes in a UUID"). Memorise
  `numbers.md` and move on.
