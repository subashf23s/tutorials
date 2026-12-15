# Ch 05 · Networking for designers

> Part 1 · Foundations · ~90 min · Prereq: ch04

## Why this matters

Most "the server is slow" problems are not the server. They are handshakes, retries,
head-of-line blocking, or a timeout mismatch between two layers that were each
configured sensibly in isolation. You do not need to be a network engineer; you need
to know where the milliseconds go and which protocol choice removes them.

## The model

### The path of one request

```
DNS lookup  →  TCP handshake  →  TLS handshake  →  HTTP request  →  server  →  response
   (0–1 RTT)      (1 RTT)          (1–2 RTT)         (1 RTT)        (compute)    (transfer)
```

For a cold connection, **most of the latency is setup, not compute.** This is why
connection reuse and edge termination beat a faster server for small requests.

### TCP, briefly

- Three-way handshake: SYN, SYN-ACK, ACK — one RTT before any data.
- Slow start: the congestion window grows from ~10 packets, doubling per RTT. A new
  connection is slow for its first few round trips.
- Keep-alive reuses the connection, avoiding handshake and slow start.
- `TIME_WAIT` holds a socket for ~60 s after close; high-churn clients exhaust ports.
- **Connection pools** are the practical answer: a fixed set of warm connections.

### TLS

| Version | Handshake cost |
|---|---|
| TLS 1.2 | 2 RTT |
| TLS 1.3 | 1 RTT |
| TLS 1.3 with session resumption | 0-RTT (with replay risk) |

0-RTT is not free: early data can be replayed by an attacker, so it must only carry
idempotent requests. Certificate rotation and OCSP stapling matter operationally —
an expired cert is a self-inflicted outage that takes down everything at once.

### HTTP evolution

| Version | Key property | Problem it fixes | Problem it has |
|---|---|---|---|
| 1.1 | One request per connection at a time | — | Head-of-line blocking; browsers open 6 connections per host |
| 2 | Multiplexed streams over one TCP connection | Application-layer HOL | TCP-level HOL: one lost packet stalls all streams |
| 3 (QUIC) | Streams over UDP, independent loss recovery | TCP HOL, connection migration | Newer, UDP sometimes blocked |

**Practical consequence:** for many small requests, HTTP/2 removes connection
proliferation; HTTP/3 removes the packet-loss stall. On a lossy mobile network, that
is a real win.

### Server push

| Mechanism | Direction | Scaling | Use when |
|---|---|---|---|
| Long polling | Server → client, simulated | Awkward | Legacy, infrequent updates |
| SSE | Server → client | Simple, HTTP | Feeds, notifications, token streaming |
| WebSocket | Bidirectional | Stateful, needs a registry | Chat, collaboration, games |

WebSockets are the expensive one: a persistent connection is state, and state means
connection registries, draining, and per-node capacity limits.

### gRPC vs REST vs GraphQL (transport view)

- **REST/JSON**: universal, cacheable by HTTP semantics, verbose.
- **gRPC**: HTTP/2 + protobuf, typed, streaming, deadlines; poor browser support
  without a proxy.
- **GraphQL**: one endpoint, client-shaped responses; hard to cache, needs query cost
  limits, and invites N+1.

### Timeouts and the mismatch that causes 502s

Every hop has a timeout, and they must be ordered:

```
client timeout  >  LB idle timeout  >  app handler timeout  >  downstream timeout
```

If the client gives up before the server, the server keeps working on a request
nobody wants. If the LB times out before the app, the app writes to a dead connection.
**Deadline propagation** (gRPC) is the clean solution: the deadline travels with the
request and every hop budgets against it.

### Packet loss and congestion control

TCP interprets loss as congestion and halves its window. At 1% loss, throughput can
drop far more than 1% because of repeated window reduction — this is why a "fine"
network can deliver terrible throughput. It also explains why retries at the
application layer do not fix a lossy path.

## Numbers to hold

- TCP handshake: 1 RTT. TLS 1.3: +1. TLS 1.2: +2.
- Same-AZ RTT ~0.5 ms; cross-region ~100 ms.
- MTU 1500 B; per-packet header ~40–60 B.
- HTTP/2 default 100 concurrent streams.
- Keep-alive 60–120 s typical; `TIME_WAIT` ~60 s.
- Browsers: 6 connections per host on HTTP/1.1.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| HTTP/2 vs HTTP/3 | Mature, broad support | Better on lossy mobile, newer |
| WebSocket vs SSE | Bidirectional, stateful | Simple, one-way, cheap to scale |
| gRPC vs REST | Fast, typed, internal | Universal, cacheable, public |
| Long timeout | Fewer false failures | Slow recovery, stuck threads |

## Traps

- Ignoring handshake cost for high-QPS small requests.
- Client timeout shorter than server processing time → duplicate work.
- Using HTTP/1.1 with dozens of parallel connections.
- Assuming TLS is free at high connection churn.
- Forgetting proxies terminate and re-establish connections (timeouts do not compose).
- Treating packet loss as a bandwidth problem.

## Build

Instrument one real request end to end: `curl -w` for DNS/connect/TLS/TTFB/transfer,
browser devtools for a page load, and a local proxy log if you can. Break the time
down by phase, then write down the single change that would cut the most latency.

---

## Grill bank

### Round 1 · Recall

**1. Break down the RTT cost of a cold HTTPS request.**

<details><summary>Answer</summary>

DNS (0–1 RTT, often cached), TCP handshake (1 RTT), TLS 1.3 handshake (1 RTT; 2 for
TLS 1.2), then the HTTP request/response (1 RTT). So roughly 3–4 RTT before the first
byte of response, plus compute. At 100 ms cross-region that is 300–400 ms of pure
setup.
</details>

**2. What problem does HTTP/2 solve, and what does it not?**

<details><summary>Answer</summary>

It solves application-layer head-of-line blocking by multiplexing many streams over
one TCP connection (and compresses headers). It does not solve TCP-level HOL: a lost
packet stalls every stream on that connection. HTTP/3/QUIC fixes that by moving
streams to independent QUIC streams over UDP.
</details>

**3. When would you choose SSE over WebSockets?**

<details><summary>Answer</summary>

When the server pushes and the client does not need to send on the same channel:
notifications, feeds, LLM token streaming. SSE is plain HTTP, works through proxies,
reconnects automatically, and does not require a connection registry or a stateful
gateway — dramatically cheaper to scale than WebSockets.
</details>

**4. Why must timeouts be ordered across hops?**

<details><summary>Answer</summary>

So the innermost timeout fires first and each layer cleans up before its caller gives
up. If the client times out first, the server keeps working on a request nobody will
read, wasting capacity and possibly writing side effects. Deadline propagation makes
this explicit: the budget shrinks as it travels.
</details>

**5. Why can 1% packet loss cut throughput by much more than 1%?**

<details><summary>Answer</summary>

TCP treats loss as congestion and reduces its congestion window, then grows it back
slowly. Frequent loss keeps the window small, so throughput collapses toward the
bandwidth-delay product of a small window. Retransmissions also add latency, which
further limits the window.
</details>

### Round 2 · Apply

**6. A mobile client makes 20 API calls per screen. What does HTTP/2 change, and what does HTTP/3 change?**

<details><summary>Answer</summary>

HTTP/2: all 20 calls multiplex over one connection, so you pay one handshake instead
of 20 and avoid the 6-connection browser limit. HTTP/3: removes the TCP-level stall
so one lost packet does not delay all 20 responses, and supports connection migration
when the phone switches networks. Both cut tail latency; HTTP/3 matters most on lossy
mobile.
</details>

**7. Client timeout 30 s, LB idle 60 s, app handler 10 s. What failure does this produce?**

<details><summary>Answer</summary>

The app gives up at 10 s and returns an error (or closes the connection), but the
client waits up to 30 s for a response that may never come, and the LB holds the
connection for 60 s. The result is a long tail of "hanging" requests, wasted
connections, and retries that pile up. Correct ordering: client 35 s > LB 30 s > app
25 s > downstream 20 s.
</details>

**8. You add a service mesh. What do you gain and what do you pay?**

<details><summary>Answer</summary>

Gain: mTLS everywhere, per-request retries/timeouts/circuit breaking without code
changes, traffic shifting for canaries, and uniform telemetry. Pay: an extra network
hop per call (typically sub-millisecond but non-zero), a sidecar per pod (memory and
CPU), a new control plane to operate, and debugging that now spans two proxies.
</details>

**9. Design the connection strategy for a service making 10k downstream calls/s.**

<details><summary>Answer</summary>

A pool of long-lived HTTP/2 connections per downstream host, sized by concurrency not
QPS (Little's Law: 10k × 20 ms = 200 in flight), with a max-streams cap and a queue
in front. Keep-alive with a health-checked pool, reconnect with jittered backoff, and
a per-host circuit breaker. Do not open a connection per request.
</details>

**10. A user on a train sees 3 s page loads. Where do you look first?**

<details><summary>Answer</summary>

The network path: packet loss and RTT variation, not server compute. Check the
connection setup cost (is it reconnecting constantly?), whether HTTP/2 or /3 is in
use, payload size, and whether the client is retrying. On a lossy mobile link, the
fixes are fewer round trips, smaller payloads, edge caching, and QUIC — not a bigger
server.
</details>

### Round 3 · Break

**11. Your TLS certificate expires at 3 a.m. What happens, and what was the design failure?**

<details><summary>Answer</summary>

Every new connection fails the handshake; existing keep-alive connections continue
until they close, so the failure looks partial and confusing. Design failure:
certificate expiry is a scheduled, knowable event with no automation. Fixes:
automated renewal (ACME), expiry alerting at 30/14/7 days, and a canary that opens a
fresh TLS connection as a synthetic check.
</details>

**12. You enable HTTP/2 and p99 gets worse for large uploads. Why?**

<details><summary>Answer</summary>

All streams share one TCP connection, so a large upload competes with small requests
for the same congestion window and can stall them (TCP-level HOL). Also, flow-control
windows may be too small for large bodies. Fixes: separate connections or hosts for
bulk transfer, tune window sizes, or use HTTP/3 where streams are independent.
</details>

**13. A proxy in the path silently drops idle connections after 60 s, but your client pools connections for 5 minutes. What happens?**

<details><summary>Answer</summary>

The client hands out a connection the proxy has already closed; the request fails
with a reset, and if there is no retry-on-idempotent-request logic, the user sees an
error. Fixes: set client keep-alive below the proxy's idle timeout, enable TCP
keep-alive probes, and retry idempotent requests once on a fresh connection.
</details>

### Round 4 · Defend

**14. "Why not just use HTTP/3 everywhere?"**

<details><summary>Answer</summary>

Because it is newer, some networks block UDP, and debugging tooling is less mature.
The benefit is largest on lossy or mobile networks; on a stable datacenter link the
difference is small. I would enable it at the edge where clients are diverse and keep
HTTP/2 internally until the operational story is boring.
</details>

**15. "gRPC is faster — why not use it for the public API?"**

<details><summary>Answer</summary>

Because browsers cannot speak it natively, it is not cacheable by HTTP semantics, and
public consumers expect REST/JSON. The speed win matters most for internal
service-to-service calls where both ends are controlled. For public APIs I would use
REST (or GraphQL with cost limits) and keep gRPC inside the mesh.
</details>
