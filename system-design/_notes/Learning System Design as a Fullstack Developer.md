# Learning System Design as a Fullstack Developer

You already build full-stack apps, so you have a head start: you’ve dealt with APIs, databases, and client-server latency. System design formalizes that into how pieces scale, fail, and trade off against each other. A good path is about 3 to 4 months at 5 to 8 hours a week.

## Phase 1: Foundations (weeks 1-3)

- **Networking:** DNS, HTTP/1.1 vs HTTP/2 vs HTTP/3, TCP vs UDP, TLS, load balancers (L4 vs L7), and CDNs.
- **Client-server basics:** REST vs GraphQL vs gRPC, idempotency, pagination, and rate limiting.
- **Numbers to know:** Latency of memory, SSD, and cross-region network calls, plus rough QPS and storage math. Interviewers and real architects both expect back-of-the-envelope estimates.

## Phase 2: Building blocks (weeks 4-7)

Learn each component’s purpose, its trade-offs, and when to avoid it.

- **Storage:** SQL vs NoSQL, indexing (B-trees vs LSM trees), replication (leader-follower, multi-leader), sharding and partitioning, and consistent hashing.
- **Caching:** Cache-aside vs write-through vs write-back, eviction policies, and cache invalidation (the hard part).
- **Messaging:** Message queues, pub/sub, Kafka-style logs, and delivery guarantees (at-least-once, exactly-once).
- **Scaling:** Horizontal vs vertical scaling, stateless services, session storage, and autoscaling.
- **Search and media:** Inverted indexes (Elasticsearch), blob storage (S3), and media pipelines.

## Phase 3: Distributed systems concepts (weeks 8-10)

- CAP and PACELC, and what “eventual consistency” actually means for users
- Consensus at a conceptual level (Raft, Paxos), leader election, and quorum
- Distributed transactions: 2PC, sagas, and outbox patterns
- Failure handling: timeouts, retries with exponential backoff and jitter, circuit breakers, and bulkheads
- Observability: logs, metrics, traces, SLIs/SLOs, and alerting

## Phase 4: Case studies and practice (weeks 11 onward)

Work through these in order, with a whiteboard or notes, following this flow: requirements → estimates → API → data model → high-level diagram → deep dive → bottlenecks.

1. URL shortener
2. Rate limiter
3. Chat app (WhatsApp/Slack)
4. News feed or Twitter timeline (fan-out on write vs read)
5. Video streaming (YouTube/Netflix)
6. Ride-sharing or food delivery (geospatial indexing)
7. Distributed key-value store
8. Payment system (idempotency, ledgers, reconciliation)

After each one, compare your design with a published one and note the differences.

## Fullstack angle

Connect each concept to something you’ve built:

- Why does your frontend need pagination or optimistic updates? What breaks at 10x traffic?
- Where do you cache: browser, CDN, API, or database query?
- How does your app handle a slow third-party API? Could a queue or circuit breaker help?
- What happens to a form submission if the server crashes mid-request? That’s the idempotency question.

## Resources

- **Designing Data-Intensive Applications** by Martin Kleppmann. This is the core text. Read it slowly.
- **System Design Interview** by Alex Xu (Vol. 1 and 2) for the interview format and case studies.
- **ByteByteGo** (newsletter and videos) for clear visual explainers.
- **Hussein Nasser** (YouTube) for deep dives into databases, networking, and protocols.
- **System Design Primer** (GitHub) as a free reference index.

## Tips

- Prefer depth over breadth. Being able to explain why you’d pick Kafka over RabbitMQ beats listing ten tools.
- Always state trade-offs out loud: “This gives us X but costs Y.”
- Draw diagrams by hand. It builds intuition faster than reading.
