# 05 · Hashing

> A hash table converts a key into an array index. Everything else — collisions, load factor, resizing, adversarial inputs — is the price of that trick.

A sorted array gives O(log n) lookup and needs no hash function. A hash table gives expected O(1) lookup and needs three things: a hash function, a collision strategy, and a resize policy. Get any of them wrong and the O(1) disappears.

This chapter builds a separate-chaining hash map from scratch, counts probes, and uses a linear-probing map as the contrast. The tests include an adversarial hash that sends every key to the same bucket, because that is the failure mode that matters.

## Why this chapter

Hashing is everywhere: language maps, database indexes, caches, deduplication, routing, compiler symbol tables. It is also the structure most often used without understanding its assumptions.

You should leave this chapter able to:

- write a deterministic 32-bit hash and explain its mixing steps;
- implement separate chaining with correct overwrite and delete semantics;
- choose a load factor and justify the resize policy;
- explain tombstones and why open addressing needs them;
- construct a set of keys that degrades a table, and say what defends against it.

## Hash functions

A hash function maps a key to an integer. For a table of capacity `m`, the index is usually

$$
h(k) \bmod m.
$$

Good properties:

- **Deterministic:** same key, same hash.
- **Uniform:** outputs spread across the range for realistic keys.
- **Fast:** cheap relative to the lookup it replaces.
- **Avalanching:** a one-bit input change flips many output bits.

`hashString` uses FNV-1a, 32-bit:

```ts
let hash = 0x811c9dc5;
for (let i = 0; i < value.length; i++) {
  hash ^= value.charCodeAt(i);
  hash = Math.imul(hash, 0x01000193);
}
return hash >>> 0;
```

FNV-1a is not cryptographic. That is fine for a hash table — you need spread, not preimage resistance. For untrusted keys on a network boundary, you need a keyed hash (SipHash, HighwayHash) so an attacker cannot precompute collisions. This is why some languages randomize string hashes per process.

`hashNumber` multiplies and xors high bits downward. Plain `key % m` is a bad hash: sequential integers map to sequential buckets, and if `m` is a power of two, only the low bits matter. The mixer makes the low bits depend on the whole word.

### The modulo trap

If `m` is a power of two, `hash % m` keeps only the low bits. A hash that is uniform in its high bits but patterned in its low bits collides badly. Two fixes: use a prime capacity, or mix the hash before masking. The reference uses `% capacity` with arbitrary capacities, and the mixers spread bits so both work.

## Separate chaining

Each bucket is a list of `[key, value]` pairs.

- `set`: hash to a bucket, scan for an equal key, overwrite or append.
- `get`: hash to the bucket, scan for an equal key.
- `delete`: hash to the bucket, find the entry, remove it from the list.

With `n` keys and `m` buckets, the average bucket length is the **load factor**

$$
\alpha = \frac{n}{m}.
$$

Under uniform hashing, the expected number of entries examined in a failed lookup is about $\alpha$, and in a successful lookup about $1 + \alpha/2$. Keep $\alpha \le 1$ and lookups are constant-time on average, with a small constant.

The reference grows at $\alpha > 0.75$ and shrinks at $\alpha < 0.2$ with a floor of 8 buckets. Resizing rehashes every entry: O(n) work, but amortized O(1) per insertion because the capacity doubles.

### Overwrite semantics

`set` on an existing key must not increase `size`. That sounds obvious, but it is the most common hash-map bug: append unconditionally and the map grows on every update, then lookup returns the first stale value. The test suite checks `set('a', 1)`, `set('a', 10)`, `size === 1`, `get('a') === 10`.

### Deletion and `undefined`

A map that stores `undefined` as a value needs `has` to distinguish "present, value undefined" from "absent". The test covers exactly that case. The internal `find` returns the entry (or `undefined`), not the value, so `has` is unambiguous.

## Open addressing

Instead of lists, store one entry per slot and probe forward on collision:

```text
index = hash % m
while slot is occupied and key differs: index = (index + 1) % m
```

Linear probing has excellent cache behaviour — consecutive slots are adjacent — but suffers **primary clustering**: a run of occupied slots grows and every key that hashes into the run walks it. At load factor $\alpha$, the expected probes for a successful search are approximately

$$
\frac{1}{2}\left(1 + \frac{1}{1-\alpha}\right),
$$

and for an unsuccessful search

$$
\frac{1}{2}\left(1 + \frac{1}{(1-\alpha)^2}\right).
$$

At $\alpha = 0.5$ those are about 1.5 and 2.5 probes; at $\alpha = 0.9$ they jump to 5.5 and 50.5. This is why the reference `LinearProbeMap` resizes at 50% load rather than 75%.

### Tombstones

Deleting from an open-addressed table cannot simply empty the slot: that would break probe chains for keys inserted after it. Instead mark the slot as a **tombstone**. Lookups continue past tombstones; insertions may reuse them. If tombstones accumulate, probe sequences lengthen even though the live key count is low, so a real implementation tracks them and rehashes when they exceed a threshold. The demo map exposes `probeSequence(key)` so you can see the walk.

### Robin Hood and other variants

Real implementations often use Robin Hood hashing (steal from the rich: displace entries with shorter probe distances), quadratic probing, or double hashing. They trade clustering for different probe patterns. The invariant is the same: every key must be findable by following the same deterministic probe sequence used to insert it.

## Adversarial keys

Suppose the hash is `() => 0`. Every key lands in bucket 0, and the map becomes a linked list:

| Operation | Expected | Adversarial |
| --- | --- | --- |
| `get` | O(1) | O(n) |
| `set` | O(1) | O(n) |
| `delete` | O(1) | O(n) |
| space | O(n) | O(n) |

The chapter test does exactly this with 25 keys and asserts correctness plus a collision count. The table still works; it is just slow. This is a **denial-of-service** vector when keys come from users and the hash is predictable: an attacker sends colliding keys and turns O(1) into O(n), exhausting CPU.

Defences:

- keyed/randomized hashing per process;
- a tree-based bucket after a threshold (Java's `HashMap` turns long bins into red-black trees, giving O(log n) worst case);
- rate limits and input validation at the boundary.

Choosing a good hash is necessary but not sufficient. The adversary gets to choose the keys.

## Invariants

- **Size:** `size` equals the number of distinct keys, regardless of collisions.
- **Lookup:** `get(k)` returns the most recent value passed to `set(k, v)`, or `undefined` if absent.
- **Delete:** after `delete(k)`, `has(k)` is false and `size` decreased by one; deleting an absent key returns false and changes nothing.
- **Load factor:** `size / capacity` stays at or below 0.75 after any `set` on the chaining map.
- **Resize:** every live entry is rehashed exactly once into the new bucket array; no entry is lost or duplicated.
- **Open addressing:** a key is found by probing from `hash(k) % capacity` through occupied slots and tombstones until the key or an empty slot.

## Complexity

| Operation | Average | Worst | Notes |
| --- | --- | --- | --- |
| `get` / `has` | O(1 + α) | O(n) | worst case = all keys collide |
| `set` | O(1 + α) amortized | O(n) | resize is O(n), amortized over growth |
| `delete` | O(1 + α) | O(n) | chaining: O(bucket length) |
| iterate | O(n + m) | O(n + m) | buckets plus entries |
| space | O(n + m) | O(n + m) | m is within a constant factor of n |

The expected bounds assume simple uniform hashing: every key equally likely to hash to every bucket, independently. Real hash functions approximate this; adversarial keys violate it deliberately.

## Exercises

Open `exercises/ch05.ts`.

1. **`hashString`** — FNV-1a over UTF-16 code units, returned as an unsigned 32-bit integer.
2. **`hashNumber`** — mix an integer so low bits depend on the whole value, returned unsigned.
3. **`HashMap`** — separate chaining with `get`, `has`, `set`, `delete`, `keys`, `values`, `entries`, `clear`, `size`, `capacity`, `loadFactor`, and `stats`. Grow at 75% load, shrink at 20% with a floor of 8.
4. **`createHashMap`** — the factory used by the tests.

```bash
npm run test:exercises -- ch05
```

The suite compares the map against a native `Map` over 200 keys, runs an all-collide hash, and checks the probe counter. Passing it means the structure is correct; the demo is where you see *why* it is fast or slow.

### Self-check

- Why does `set` on an existing key need to scan before appending?
- What breaks in open addressing if `delete` sets a slot to empty instead of a tombstone?
- Why is the worst-case lookup O(n) even with a good hash function?
- At load factor 0.9, why does linear probing degrade faster than chaining?
- What is the difference between `has(k)` and `get(k) !== undefined`, and why does it matter?
- How would you make a hash table resistant to a user who can choose keys?

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 11 — chaining, open addressing, and universal hashing.
- Sedgewick & Wayne, *Algorithms*, §3.4 — hash tables with the actual probe-cost formulas.
- Java `HashMap` source — treeified bins as a worst-case defence.
- Aumasson and Bernstein, *SipHash* — keyed hashing for hash-table keys.
