# Senior Backend Interview Prep (AWS SAM + TypeScript)

Dec 19, 2026 · @Subash Thatheuse

## Node.js and TypeScript Runtime

- **Event loop:** phases (timers, poll, check), microtasks vs macrotasks, `process.nextTick`, why blocking the loop hurts every request
- **Async patterns:** `Promise.all`, `allSettled`, `race`; `AbortController` and timeouts; retry with exponential backoff and jitter
- **Streams and buffers:** backpressure, piping large payloads to S3 without loading them into memory
- **Memory:** heap vs external memory, common leaks (global caches, unbounded maps, closures over large objects)
- **Concurrency:** worker threads for CPU-bound work, child processes, why Lambda scales by instances, not threads
- **TypeScript:** generics, discriminated unions, `satisfies`, `unknown` at input boundaries, runtime validation with Zod, `tsconfig` strictness settings
- **Modules:** ESM vs CJS in Lambda, bundling with esbuild, tree shaking, dynamic `import()`

## AWS SAM and Infrastructure as Code

- **Template anatomy:** `Globals`, `Parameters`, `Conditions`, `Resources`, `Outputs`; when to use `Mappings` and `Transform`
- **Resource types:** `AWS::Serverless::Function`, `Api` vs `HttpApi` events, `SimpleTable`, `StateMachine`, `Connector` resources
- **Policies:** SAM policy templates (`DynamoDBCrudPolicy`, `SQSPollerPolicy`) vs hand-written least-privilege IAM; when each is appropriate
- **Workflow:** `sam build` (with `--use-container` when needed), `sam local invoke`, `sam local start-api`, `sam deploy` with `samconfig.toml` profiles per environment
- **Build method:** esbuild through `Metadata` (`BuildMethod: esbuild`), `external` modules, sourcemaps, handler and entry-point naming
- **Change sets:** how `sam deploy` creates them, what a drift or failed rollback looks like, and how to recover a stack stuck in `UPDATE_ROLLBACK_FAILED`
- **Nested stacks vs separate stacks:** when to split by lifecycle and ownership, and how cross-stack references (`Outputs` + `Fn::ImportValue`, or SSM parameters) create coupling
- **SAM vs CDK vs Terraform:** be able to explain the trade-offs (YAML + transforms vs code-based constructs vs multi-cloud state management)

## Lambda Internals and Performance

- **Execution model:** init phase vs invoke phase, execution environment reuse, what persists between invocations (connections, module-level state)
- **Cold starts:** causes (bundle size, VPC attachment, runtime init, heavy module-level imports), fixes (smaller bundles, ARM64, SnapStart where applicable, provisioned concurrency for latency-critical paths)
- **Memory and CPU:** CPU scales with memory; use AWS Lambda Power Tuning to find the cost-latency sweet spot
- **Concurrency:** account limits, reserved concurrency to protect downstream systems, throttling behavior for sync vs async invocations
- **Timeouts:** API Gateway’s 29-second limit vs Lambda timeout; design long work as async jobs
- **SDK practice:** AWS SDK v3 modular clients, creating clients outside the handler, keep-alive connections
- **Limits to know:** payload size (6 MB sync), `/tmp` storage, environment variable size, deployment package size

## API Design and Security

- **REST design:** resource naming, status codes, idempotent methods, pagination (cursor vs offset), filtering, versioning strategy
- **REST vs HTTP API in API Gateway:** features, cost, and when each fits; JWT authorizers vs Lambda authorizers
- **Authentication and authorization:** Cognito user pools, JWT verification, IAM auth for service-to-service calls, authorization checked in every handler, not only at the gateway
- **Input validation:** schema validation at the edge (Zod, JSON Schema via API Gateway models), rejecting unknown fields
- **Error model:** consistent error envelope, no stack traces or internal IDs leaked, mapping AWS and domain errors to HTTP codes
- **OWASP API Top 10:** broken object-level authorization (BOLA), mass assignment, excessive data exposure, rate limiting, security misconfiguration
- **Secrets:** Secrets Manager or SSM Parameter Store, never in source or plain environment variables; rotation
- **Edge protection:** WAF rules, throttling and usage plans, CORS configuration

## Data Layer: DynamoDB and Relational

**DynamoDB**

- **Access-pattern-first modeling:** list every query before designing keys; partition key and sort key choices
- **Single-table design:** when it helps, when it hurts; entity prefixes, item collections
- **Secondary indexes:** GSI vs LSI, sparse indexes, projection choices, eventual consistency on GSIs
- **Writes:** condition expressions for optimistic locking, `TransactWriteItems` limits, batch write behavior and unprocessed items
- **Capacity:** on-demand vs provisioned, hot partitions, adaptive capacity, item size limit (400 KB)
- **Features:** TTL, DynamoDB Streams, point-in-time recovery, global tables

**Relational (RDS or Aurora)**

- Indexing and query plans, N+1 queries, transactions and isolation levels
- RDS Proxy for connection pooling with Lambda; why connection storms matter
- Migrations and backward-compatible schema changes (expand, migrate, contract)

**Caching:** ElastiCache (Redis) patterns (cache-aside, TTL, invalidation), DAX for DynamoDB read latency

## Event-Driven Architecture and Workflows

- **SQS:** standard vs FIFO, visibility timeout, long polling, `ReportBatchItemFailures` for partial batch failure, redrive policy and dead-letter queues
- **SNS:** fan-out to multiple SQS queues, message filtering, delivery retries
- **EventBridge:** event buses, rules and patterns, schema design, cross-account events, archive and replay
- **Step Functions:** Standard vs Express workflows, retries and catch blocks, Map and Parallel states, the saga pattern for multi-step transactions with compensation
- **Ordering and duplicates:** at-least-once delivery is the default; design consumers to tolerate duplicates and out-of-order messages
- **Choosing a pattern:** request-response vs async events vs orchestration vs choreography, with the trade-off for each

## Reliability and Idempotency

- **Idempotency keys:** where the key comes from, how to store it (DynamoDB conditional write with TTL), handling concurrent duplicate requests
- **Retries:** which errors are retryable, exponential backoff with full jitter, SDK retry modes, retry budgets to avoid amplifying outages
- **Timeouts at every hop:** Lambda, HTTP clients, database calls; propagate deadlines
- **Partial failure:** saga compensation, outbox pattern for reliable event publishing, dual-write problems
- **Dead-letter queues and replay:** alarms on DLQ depth, a safe redrive process, poison message handling
- **Circuit breakers and bulkheads:** protecting downstream systems, graceful degradation
- **Rate limiting:** token bucket vs fixed window, per-client limits, where to enforce them

## Observability

- **Structured logs:** JSON logs in CloudWatch with request ID, correlation ID, and tenant ID; log levels; never log secrets or PII
- **Lambda Powertools for TypeScript:** logger, tracer, and metrics utilities; their standard patterns
- **Metrics:** Embedded Metric Format (EMF) for custom metrics, RED metrics (rate, errors, duration) per endpoint
- **Tracing:** AWS X-Ray or OpenTelemetry, propagating trace context across SQS, SNS, and EventBridge hops
- **Alarms:** on error rate, p99 latency, throttles, DLQ depth, and iterator age for stream consumers
- **SLOs:** define an availability and latency target, an error budget, and alerts on burn rate
- **Debugging production:** log insights queries, replaying a failed event, reading X-Ray service maps

## Testing

- **Unit tests:** Vitest or Jest; mock AWS SDK v3 clients with `aws-sdk-client-mock`; test pure business logic apart from handlers
- **Local testing:** `sam local invoke` with event fixtures, `sam local start-api`, DynamoDB Local, LocalStack where it fits
- **Integration tests:** against a deployed ephemeral stack per branch or per developer, with cleanup automated
- **Contract tests:** schemas shared between producer and consumer, EventBridge schema validation
- **Load testing:** k6 or Artillery; find the concurrency limit and the database hot spot before launch
- **Failure testing:** simulate throttling, timeouts, and partial batch failures

## CI/CD, Deployment and Environments

- **Pipeline:** GitHub Actions or CodePipeline; lint, typecheck, unit tests, `sam build`, deploy, smoke test
- **Environments:** one `samconfig.toml` profile per stage, parameter overrides, separate AWS accounts for prod
- **Safe deploys:** gradual traffic shifting for Lambda aliases (CodeDeploy canary or linear), CloudWatch alarm-based automatic rollback
- **Permissions:** OIDC from GitHub Actions to AWS instead of long-lived access keys
- **Database migrations:** run as a separate step, backward-compatible changes, rollback plan
- **Drift and governance:** CloudFormation drift detection, stack policies, termination protection on stateful resources

## Cost Optimization

- **Lambda pricing:** requests plus GB-seconds; short, chatty functions cost more than they seem
- **Right-sizing:** Power Tuning results, ARM64 (Graviton) for lower cost and often better performance
- **API Gateway:** HTTP API is cheaper than REST API where its features suffice; caching only where it pays off
- **DynamoDB:** on-demand vs provisioned break-even, avoiding scans, projecting only needed attributes
- **Logs:** CloudWatch Logs ingestion cost, log retention periods, sampling debug logs
- **Data transfer:** NAT Gateway costs when Lambda runs in a VPC; VPC endpoints for S3 and DynamoDB
- **Scheduled and batch work:** EventBridge Scheduler, batching SQS messages to reduce invocations

## Backend System Design

Practice these out loud, covering requirements, API, data model, scaling, failure modes, and cost.

- **URL shortener:** ID generation, redirect latency, caching, analytics pipeline
- **Notification system:** fan-out with SNS and SQS, per-channel retries, user preferences, rate limits per provider
- **Rate limiter:** token bucket in DynamoDB or Redis, distributed consistency trade-offs
- **Order and payment processing:** idempotency, saga with compensation, outbox pattern, reconciliation
- **File processing pipeline:** S3 events, Step Functions or SQS workers, retries, progress tracking
- **Multi-tenant SaaS API:** tenant isolation in DynamoDB, noisy-neighbor limits, per-tenant metrics
- **Feed or activity stream:** fan-out on write vs fan-out on read, hot keys, pagination

**Framework for any system design question**

1. Clarify functional and non-functional requirements (latency, throughput, consistency, durability)
2. Estimate scale and define the access patterns
3. Design the data model and API contract
4. Choose the synchronous and asynchronous boundaries
5. Cover failure modes: retries, idempotency, timeouts, DLQs
6. Discuss observability, security, cost, and what changes at 10x scale

## Senior Soft Skills and STAR Stories

- **Ownership:** a service or system you owned end to end, from design to on-call
- **Technical decisions:** when you chose serverless vs containers vs a monolith, and what you gave up
- **Incidents:** a production outage you led or contributed to, the root cause, and the follow-up changes
- **Cross-team work:** API contracts agreed with frontend or data teams; handling breaking changes
- **Mentoring and standards:** code review practices, ADRs, runbooks
- **Cost and performance:** a cost reduction or latency improvement with measured results

**Prepare 6–8 STAR stories** covering: an outage and its fix, a cost reduction, a migration, a hard trade-off, a conflict you resolved, and a time you changed a team’s practice.

## Job-Switch Checklist

- [ ] **Resume:** quantified impact (for example, “cut Lambda cold-start p99 from 1.8s to 400ms by moving to ARM64 and trimming the bundle”), SAM and TypeScript specifics, AWS services by name
- [ ] **Portfolio or GitHub:** one SAM project with API Gateway, DynamoDB, SQS, tests, and a CI pipeline
- [ ] **Take-home assignments:** a README with architecture notes and trade-offs, tests, and a deploy script
- [ ] **Live coding:** implement a rate limiter, a retry wrapper with backoff, or a small DynamoDB access layer
- [ ] **DSA:** medium-level arrays, hashmaps, graphs; many backend loops still include one
- [ ] **Salary negotiation:** market rates for your level and location, total compensation, leverage from competing offers
- [ ] **Questions to ask:** on-call load, deployment frequency, how they handle schema migrations, how they measure cost

## Six-Week Study Plan

| Week | Focus |
| --- | --- |
| 1 | Node.js and TypeScript runtime, event loop, async patterns |
| 2 | SAM template, local testing, build an API with DynamoDB (single-table design) |
| 3 | Event-driven pieces: SQS with partial batch failures, EventBridge, Step Functions |
| 4 | Reliability and observability: idempotency, retries, Powertools, alarms |
| 5 | System design practice (2–3 problems per week, out loud) |
| 6 | Live coding, STAR stories, mock interviews, resume polish |

**Best practice:** build one SAM project with API Gateway, DynamoDB, SQS, tests, and a CI pipeline, then apply each topic to it. Interviewers often ask follow-up questions about systems you have actually run in production.
