# Ch 16 · Identity, authentication, and authorisation

> Part 3 · Interfaces · ~90 min · Prereq: ch14

## Why this matters

Identity is the one subsystem where a design mistake is a breach, not a bug. It is
also where most teams accumulate accidental complexity: three token types, two session
stores, permissions checked in the UI and again in three services with different rules.

The goal is not "secure" as a vibe. It is a small number of decisions you can explain
and an authorisation model that fails closed.

## The model

### The three words

- **Authentication (authn)** — who are you?
- **Authorisation (authz)** — what may you do?
- **Identity** — the durable record of who, used by both.

Conflating them produces systems where a valid token is treated as permission.

### Sessions vs tokens

| | Server session | Stateless token (JWT) |
|---|---|---|
| Storage | Session store | Client holds it |
| Revocation | Instant | Hard (needs a denylist) |
| Scale | Shared store lookup | Local verification |
| Risk | Session fixation, store outage | Theft, replay, no revocation |

The honest answer: **short-lived access tokens + a refresh token with rotation**, and a
revocation list for the access tokens you cannot wait to expire.

### Password storage

- **Never encrypt** passwords — hash them.
- **bcrypt / scrypt / argon2id** with a per-user salt and a tunable cost.
- Cost factor: calibrate to ~100–250 ms on your hardware.
- Never log them, never email them, never impose arbitrary complexity rules without
  length.

### OAuth 2.0 and OIDC

| Flow | Use |
|---|---|
| Authorization code + PKCE | Web and mobile apps (the default) |
| Client credentials | Service-to-service |
| Device code | TVs, CLIs |
| Implicit | **Dead** — token in URL fragment, no PKCE |

**PKCE** prevents authorization-code interception by binding the code exchange to a
client-generated verifier. It is required for public clients and recommended everywhere.

**OIDC** adds an **ID token** (who the user is) on top of OAuth's **access token** (what
the app may do). Validate the ID token: signature, issuer, audience, expiry, nonce.

### JWT

```
header.payload.signature
```

- **Signed** (JWS) — tamper-evident, readable by anyone.
- **Encrypted** (JWE) — confidential, rarely needed.
- Verify: signature, `iss`, `aud`, `exp`, `nbf`, and the algorithm — **reject `alg:
  none`** and algorithm confusion attacks.
- Stateless: no revocation without a denylist or short TTL.

### Sessions and cookies

- `HttpOnly` (no JS access), `Secure` (HTTPS only), `SameSite=Lax/Strict` (CSRF).
- Rotate the session ID on login (fixation).
- Idle timeout and absolute timeout.
- Store server-side with a random, high-entropy ID — not user data.

### Authorisation models

| Model | Shape | Use |
|---|---|---|
| RBAC | Roles → permissions | Coarse, stable orgs |
| ABAC | Attributes and policies | Context-dependent rules |
| ReBAC | Relationships (Zanzibar) | Per-document sharing, orgs |
| Policy engine | Central rules (OPA) | Consistent cross-service policy |

**The critical rule:** authorise in the data layer, not the UI. A query must be scoped
to the caller (`WHERE tenant_id = ?`) so a missing check fails closed, not open.

### Multi-tenancy isolation

| Model | Isolation | Cost | Use |
|---|---|---|---|
| Shared schema + `tenant_id` | Low | Low | Most SaaS |
| Schema per tenant | Medium | Medium | Hundreds of tenants |
| Database per tenant | High | High | Regulated / enterprise |

The trade is blast radius vs operational cost. A shared-schema bug can leak across
tenants; a database-per-tenant fleet is expensive to migrate and monitor.

### Service-to-service

- **mTLS** with short-lived certificates (SPIFFE/workload identity).
- **No static secrets in env vars** — use a secrets manager with rotation.
- Least privilege per service; audit every grant.

### Encryption and privacy

- TLS in transit; encryption at rest with **envelope encryption** (data key wrapped by
  a KMS key).
- Key rotation must be routine, not an incident.
- **PII inventory**: know where it lives, including logs, backups, derived indexes, and
  analytics.
- Deletion must reach backups and derived stores — design for it, do not discover it.

## Numbers to hold

- bcrypt cost 12 ≈ 250 ms; argon2id tunable.
- Access token TTL 5–60 min; refresh 7–30 days with rotation.
- JWT verification is local — no round trip.
- mTLS adds ~1 RTT at connection setup, amortised by pooling.
- DB-per-tenant: practical to ~hundreds of tenants.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| JWT vs session | Fast, no revocation | Revocable, one lookup |
| Shared schema vs DB-per-tenant | Cheap, noisy neighbour | Isolated, expensive |
| Central policy vs in-service | Consistent, latency hop | Fast, drift |
| Short vs long tokens | Safer, more refresh traffic | Fewer refreshes, bigger window |

## Traps

- Tokens in `localStorage` (XSS exfiltration).
- Long-lived JWTs with no revocation.
- Authorising in the UI only.
- Tenant ID taken from the request body instead of the token.
- Secrets in env vars and logs.
- Deletion that misses backups and derived indexes.
- Rolling your own crypto.

## Build

Implement OAuth2 authorization-code + PKCE with a session cookie. Add RBAC and a
tenant-scoped query guard that fails closed. Write the threat model for each endpoint:
what an attacker with a stolen token, a stolen session, and a valid account can do.

---

## Grill bank

### Round 1 · Recall

**1. Design login for web + mobile. Where does the token live, and how do you revoke it?**

<details><summary>Answer</summary>

Web: authorization code + PKCE, session cookie (`HttpOnly`, `Secure`, `SameSite`) for the
app session; the server holds tokens. Mobile: PKCE with tokens in the OS keychain.
Access tokens short-lived (5–15 min), refresh tokens rotated on use. Revocation: delete
the refresh token server-side and add the access token's `jti` to a denylist until it
expires.
</details>

**2. Why is implicit flow dead, and what does PKCE protect against?**

<details><summary>Answer</summary>

Implicit returns the access token in the URL fragment, where it leaks via history,
referrers, and logs, and it has no code exchange to bind. PKCE protects the authorization
code from interception by requiring a client-generated verifier at exchange time, so a
stolen code is useless without it.
</details>

**3. What claims must you validate on an ID token?**

<details><summary>Answer</summary>

Signature (against the issuer's JWKS), `iss` (expected issuer), `aud` (your client ID),
`exp`/`nbf` (time), `nonce` (replay), and the algorithm (reject `none` and unexpected
algorithms). Skipping any of these is a known attack class.
</details>

**4. Why authorise in the data layer rather than the UI?**

<details><summary>Answer</summary>

Because the UI is not a security boundary — any client can call the API directly. Scoping
queries to the caller (`WHERE tenant_id = ?` from the token) means a missing check
returns nothing rather than everything, so authorisation fails closed by construction.
</details>

**5. Shared schema vs database-per-tenant — one line each.**

<details><summary>Answer</summary>

Shared schema: all tenants in one database with `tenant_id`, cheap and easy to operate,
but one bug or one hot tenant affects everyone. Database-per-tenant: strong isolation
and per-tenant scaling/restore, but a fleet to manage, migrations across hundreds of
databases, and higher cost.
</details>

### Round 2 · Apply

**6. Per-document permissions for 50M documents. Design the authorisation model.**

<details><summary>Answer</summary>

ReBAC (Zanzibar-style): relationships like `document:42#viewer@user:7`,
`document:42#viewer@group:eng#member`. Check = a graph reachability query, cached
aggressively with a version. Store tuples in a dedicated service with an index on
`(object, relation)`; cache decisions per (user, document, version). For list endpoints,
filter by a precomputed set of accessible documents rather than checking each one.
</details>

**7. A JWT is valid for 24 h and the user is fired. What happens, and how do you fix it?**

<details><summary>Answer</summary>

They retain access for up to 24 h. Fix: shorten access-token TTL to minutes, check a
revocation/denylist on sensitive operations, and revoke refresh tokens immediately. For
immediate lockout, the identity provider must publish a revocation event that services
consume, or the token must carry a version checked against a fast store.
</details>

**8. Design service-to-service auth for 200 microservices.**

<details><summary>Answer</summary>

Workload identity (SPIFFE) with short-lived mTLS certificates issued by a control plane,
rotated automatically. Each service has a policy of which callers may invoke it, enforced
at the mesh or in the app. No static secrets; secrets manager for third-party credentials.
Audit every authorization decision.
</details>

**9. GDPR deletion request arrives. Enumerate every place the data lives.**

<details><summary>Answer</summary>

Primary DB rows, replicas, caches (Redis, CDN), search indexes, analytics warehouse,
logs, backups, derived ML features, and third-party processors. Order: stop new writes →
delete/anonymise primary → invalidate caches → reindex search → delete from warehouse →
schedule backup expiry → notify processors. Verify with a tombstone record that the
deletion completed everywhere.
</details>

**10. A tenant's API key leaks. What is your incident response?**

<details><summary>Answer</summary>

Revoke the key immediately, issue a new one out-of-band, audit the key's recent activity
for abuse, rate-limit or block the source, notify the tenant, and check whether the key
granted more than it should have (least privilege would have bounded the damage).
Post-incident: shorten key lifetimes and add rotation.
</details>

### Round 3 · Break

**11. Your session store goes down. What do users see?**

<details><summary>Answer</summary>

Everyone is logged out, or every request fails if the store is on the critical path. The
design choice: fail closed (logged out — safe, disruptive) or fall back to a signed cookie
(session continues, but revocation is unavailable). Most systems choose short-lived signed
cookies plus a store, so a store outage degrades to "cannot revoke" rather than "cannot
log in."
</details>

**12. An attacker steals a refresh token. What limits the damage?**

<details><summary>Answer</summary>

Refresh token rotation with reuse detection: each refresh invalidates the old token, and
reuse of a rotated token signals theft, so the whole token family is revoked. Bind the
token to the client (device fingerprint, DPoP), use short access-token TTLs, and alert on
anomalous refresh patterns (new IP/geo).
</details>

**13. A developer adds `?tenant_id=` to a query parameter and the code trusts it. What is the impact?**

<details><summary>Answer</summary>

Any authenticated user can read or modify another tenant's data by changing the parameter
— a cross-tenant data breach. The fix is structural: derive the tenant from the
authenticated principal, never from user input, and enforce it with row-level security or
a query guard so it cannot be forgotten.
</details>

### Round 4 · Defend

**14. "Why not use a long-lived JWT and skip the session store? It's simpler."**

<details><summary>Answer</summary>

Because simplicity today is an incident tomorrow: no revocation, no logout-everywhere, and
a stolen token is valid until expiry. The session store (or short TTL + refresh rotation)
is the mechanism that makes revocation possible. I would rather run a small, highly
available store than accept a 24-hour compromise window.
</details>

**15. "We're behind a VPN, so we don't need per-service auth."**

<details><summary>Answer</summary>

The VPN authenticates the network, not the workload — any compromised host inside the
perimeter can call every service. That is the flat-network assumption that turns one
breach into a full compromise. Per-service identity and authorisation limit lateral
movement; the VPN is a coarse outer boundary, not a substitute.
</details>
