# Ch 30 · Case study: chat and presence

> Part 6 · Case studies · ~45 min design + grill · Prereq: ch05, ch09, ch13

## The prompt

"Design a chat system: 1:1 and group messages, delivery and read receipts, presence,
multi-device sync. Scale to 50M concurrent connections."

## Requirements

- 50M concurrent WebSocket connections.
- 1:1 and group chats up to 500 members.
- Message delivery within ~100 ms; ordering per conversation.
- Offline delivery, multi-device sync, presence.
- Optional E2E encryption.

## The design

### 1. Connection tier

50M connections / 100k per gateway ≈ 500 gateways.

```
client ↔ WebSocket gateway ↔ message bus (Kafka) ↔ chat service ↔ storage
```

Each gateway keeps a **connection registry**: `user_id → gateway_id` in Redis with a TTL
heartbeat. A message for a user is routed to the gateway holding the connection.

### 2. Message flow

```
1. Client sends message to gateway
2. Gateway → chat service (validate, assign sequence)
3. Chat service persists, then publishes to conversation topic
4. Gateways holding recipients' connections deliver
5. Recipients ack → delivery receipt event
```

### 3. Ordering

- Per-conversation sequence number assigned by the chat service (a single writer per
  conversation, or a per-conversation counter).
- Clients order by sequence, not timestamp.
- Group ordering is per-conversation, not global.

### 4. Offline and multi-device

- Each device has a **sync cursor** (last sequence seen).
- On reconnect, the client sends its cursor and receives the delta.
- Offline messages are stored per conversation; delivery is at-least-once, dedup by
  message ID.

### 5. Presence

- Heartbeat every 30 s; TTL in Redis.
- Presence fan-out to friends is expensive — publish transitions to a presence topic, and
  let interested clients subscribe; do not query presence for every contact on connect.
- "Last seen" is a coarser, cheaper signal.

### 6. Receipts

- Delivered/read receipts are events per message per user — they fan out by group size.
- Batch them for large groups ("read by 42").

### 7. Storage

- Messages: wide-column or sharded Postgres by `conversation_id`, time-ordered.
- Conversation metadata: relational.
- Media: object storage + CDN, with pre-signed upload URLs.

### 8. E2E encryption

- Key distribution per device; the server stores ciphertext only.
- Multi-device requires key sharing (sender keys, or per-device sessions).
- Trade: no server-side search or moderation of content.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Transport | WebSocket + registry | Bidirectional, low latency |
| Ordering | Per-conversation sequence | Scalable and sufficient |
| Delivery | At-least-once + dedup | Simpler than exactly-once |
| Presence | Pub/sub transitions | Avoids N× queries |

## Failure modes

- **Gateway dies** → 100k clients reconnect; thundering herd on the registry and auth.
- **Registry stale** → messages routed to a dead gateway; TTL + re-registration.
- **Sequence assignment hotspot** → a busy conversation serialises; shard or use a
  per-conversation actor.
- **Receipt storm** → large group receipts fan out; batch them.

## Grill

**1. How do you route a message to a user on 3 devices?**
<details><summary>Answer</summary>
The registry maps `user_id → [gateway_ids]` (one per device). Publish the message to all
gateways; each delivers to its device. Each device has its own sync cursor, so offline devices
catch up on reconnect.
</details>

**2. What breaks if the gateway holding a connection dies?**
<details><summary>Answer</summary>
Those clients are disconnected and reconnect (with jitter) to another gateway, re-register, and
sync from their cursor. Messages sent during the gap are stored and replayed. The risk is a
reconnect storm — mitigate with jitter and connection rate limiting.
</details>

**3. How do you order messages in a 500-person group?**
<details><summary>Answer</summary>
A per-conversation sequence number assigned by a single writer (an actor/partition for that
conversation). Clients sort by sequence. This gives total order within the conversation without
global coordination.
</details>

**4. Design presence for 50M users without melting.**
<details><summary>Answer</summary>
Heartbeat → Redis TTL per user. Publish transitions to a presence topic; clients subscribe to
the contacts they are currently viewing. Never compute presence for all contacts on connect. Use
coarser "last seen" for the rest.
</details>

**5. How do you guarantee no message loss?**
<details><summary>Answer</summary>
Persist before acknowledging to the sender, replicate, and deliver at-least-once with dedup by
message ID. The client acks delivery; unacked messages are replayed on reconnect. State the
durability window.
</details>

**6. A user's device is offline for a week. What happens?**
<details><summary>Answer</summary>
Messages are stored per conversation; on reconnect the client sends its cursor and receives the
delta (paginated). If the history is too large, sync the recent window and lazy-load older
messages. Do not push a week of payload in one message.
</details>

**7. E2E encryption and server-side search are incompatible. What do you do?**
<details><summary>Answer</summary>
Choose: E2E means the server cannot search or moderate content; search must be client-side or
opt-in with key escrow. This is a product decision with legal implications, not a purely
technical one.
</details>

**8. Receipts for a 500-person group generate 500 events per message. How do you scale?**
<details><summary>Answer</summary>
Batch receipts and store aggregate counts ("read by 42/500"), or only send receipts for 1:1 and
small groups. For large groups, show a read count rather than per-user state.
</details>

**9. "Why not use HTTP polling instead of WebSockets?"**
<details><summary>Answer</summary>
Polling wastes bandwidth and adds latency (poll interval). WebSockets give push with low
overhead, at the cost of stateful connections, a registry, and draining on deploy. For
infrequent updates, SSE or polling is simpler and cheaper.
</details>
