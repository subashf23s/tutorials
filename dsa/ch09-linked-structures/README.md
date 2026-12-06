# 09 · Linked structures

> Arrays win when you index. Linked lists win when you splice. The whole chapter is about which operation you actually need, and what each pointer costs.

Chapter 02 measured contiguous storage: random access is O(1), but inserting at the front shifts every element. A linked list trades that access for O(1) insertion and removal **at a node you already hold**. The catch is that finding that node is O(n), so the first question about any linked structure is "which pointer did I keep?"

This chapter builds three shapes — singly linked, doubly linked with a sentinel, and circular — and then uses them for two real problems: an LRU cache and Josephus elimination. The LRU cache is the important one. It is the canonical example of two structures cooperating: a hash table for lookup, a doubly linked list for recency.

## Why this chapter

- **Pointer surgery is a skill.** Reversing a list, unlinking a node, and moving a node to the front are the exercises that make deletion in trees and graphs readable later.
- **Sentinels remove edge cases.** A circular doubly linked list with one sentinel has no `head === null` branch in insert or delete.
- **Amortized structures compose.** An LRU cache is not a clever data structure; it is a hash map plus a list, each doing what it is good at.
- **Cache behaviour differs.** Nodes are scattered, so traversal is pointer-chasing and each step can miss cache. The complexity is the same as an array scan; the constant is not.

You should leave this chapter able to:

- implement singly and doubly linked lists with correct head/tail/count maintenance;
- explain why a sentinel ring simplifies insertion and deletion;
- reverse a singly linked list iteratively in one pass;
- build an LRU cache with O(1) get and set;
- write Josephus elimination without rescanning the circle.

## Singly linked lists

A node is a value and a `next` pointer. The list holds `head`, optionally `tail`, and a count.

```ts
class Node<T> {
  next: Node<T> | null = null;
  constructor(public value: T) {}
}
```

The operations and their real costs:

| Operation | Cost | Why |
| --- | --- | --- |
| `pushFront` | O(1) | allocate, point at old head |
| `pushBack` | O(1) with tail | tail pointer avoids the walk |
| `removeFirst` | O(1) | move head, fix tail if empty |
| `removeLast` | O(n) | no back pointer, must find the predecessor |
| `nodeAt(i)` | O(n) | walk from the head |
| `insertAt(i)` | O(n) | walk, then O(1) splice |
| `reverse` | O(n) | rewire each `next` once |

The missing back pointer is the whole asymmetry. If `removeLast` is hot, a singly linked list is the wrong structure. A doubly linked list fixes it for one extra pointer per node.

Reversal is three pointers moving forward:

```ts
let previous = null;
let node = head;
while (node) {
  const next = node.next;
  node.next = previous;
  previous = node;
  node = next;
}
head = previous;
```

The invariant is: `previous` is the already-reversed prefix, `node` is the unprocessed suffix. Every node is touched once.

## Doubly linked lists and sentinels

A doubly linked node has `prev` and `next`. The usual implementation uses a **sentinel**: a node that is never a real element and points at itself when the list is empty.

```
sentinel.next -> first        sentinel.prev -> last
empty: sentinel.next === sentinel.prev === sentinel
```

With a sentinel, insert and delete never branch on `head`, `tail`, or `null`:

```ts
private insertBetween(before: Node<T>, after: Node<T>, value: T): Node<T> {
  const node = new Node(value);
  node.prev = before;
  node.next = after;
  before.next = node;
  after.prev = node;
  count++;
  return node;
}
```

Deleting a node you already hold is four assignments and O(1). That is exactly what the LRU cache needs.

## Circular lists and Josephus

A circular list has no terminal null: the last node points back to the first. It is natural for round-robin scheduling and for elimination problems.

Josephus: `n` people in a circle, eliminate every `k`-th, report the order. A naive array removes from the middle in O(n), giving O(n²). A circular list with a maintained `previous` pointer finds each victim in O(k) steps and unlinks in O(1). The `previous` pointer is the trick: after removing `current`, the next scan starts from `current.next`, and `previous` is already correct.

```ts
for (let remaining = n; remaining > 0; remaining--) {
  for (let step = 1; step < k; step++) {
    before = current;
    current = current.next!;
  }
  order.push(current.value);
  before.next = current.next;
  current = current.next!;
}
```

The total work is O(nk), not O(n²), and the list shape never shifts.

## LRU cache

A least-recently-used cache needs three operations in O(1):

- `get(key)` — return the value and mark it most recent;
- `set(key, value)` — insert or update and mark most recent;
- evict the least recent entry when full.

A hash map alone cannot order entries. A list alone cannot find a key. Combine them: the map stores `key -> node`, and the list is ordered from most to least recent.

On a hit, move the node to the front. On a miss with a full cache, remove the tail node and delete its key from the map, then insert at the front.

```ts
get(key: K): V | undefined {
  const node = this.map.get(key);
  if (!node) { this.stats.misses++; return undefined; }
  this.stats.hits++;
  this.list.moveToFront(node);
  return node.value.value;
}
```

The subtle part is the invariant: **every key in the map has exactly one node in the list, and vice versa**. A failed eviction or a duplicate node breaks it. Tests should exercise random get/set sequences against a simple array-based model, which is exactly what this chapter's suite does.

## Invariants

- **Singly:** `head` is null exactly when `tail` is null and `count === 0`; following `next` from `head` visits exactly `count` nodes and ends at `tail`.
- **Singly reverse:** the list is a permutation of the original values, in reverse order, and `tail` points at the old head.
- **Doubly:** for every node, `node.next.prev === node` and `node.prev.next === node` (including the sentinel).
- **Sentinel ring:** `sentinel.next` is first and `sentinel.prev` is last; an empty list has both equal to the sentinel.
- **LRU:** map size equals list length; the list is strictly ordered by last access; the tail is the next eviction.
- **Josephus:** the circular link is never null; each elimination removes exactly one node and leaves the ring connected.

## Complexity

For `n` elements:

| Structure / operation | Time | Space |
| --- | --- | --- |
| Singly push/pop front | O(1) | O(1) |
| Singly push back with tail | O(1) | O(1) |
| Singly remove last | O(n) | O(1) |
| Doubly insert/remove at a held node | O(1) | O(1) |
| LRU get/set | O(1) expected | O(capacity) |
| Josephus elimination | O(nk) | O(n) |

The LRU bound is expected because the hash map is expected O(1); a bad hash function degrades it. The list operations themselves are worst-case O(1).

## Exercises

Open `exercises/ch09.ts`.

1. **`SinglyLinkedList`** — head, tail, count; push/pop at both ends; `nodeAt`, `insertAt`, `removeAt`; `indexOf`, `remove`, `toArray`, `reverse`, `clear`.
2. **`DoublyLinkedList`** — a sentinel ring with `pushFront`, `pushBack`, `nodeAt`, `find`, `removeNode`, `remove`, `moveToFront`, and both traversal directions.
3. **`LRUCache`** — hash map plus list, with hit/miss/eviction stats and a `keys()` order from most to least recent.
4. **`josephusOrder` / `josephusSurvivor`** — build the circle once, maintain `previous`, and unlink each victim in O(1).

```bash
npm run test:exercises -- ch09
```

The suite checks link consistency in both directions, reversal and clear, random LRU sequences against an array model, duplicate minima in the cache, and the Josephus order for several `(n, k)` pairs.

### Self-check

- Why is `removeLast` O(n) on a singly linked list even with a tail pointer?
- Draw the four pointer assignments that insert a node between `before` and `after` in a doubly linked list. Which pair must be written first if you are paranoid about losing the rest of the list?
- What invariant does the sentinel restore that `head === null` checks otherwise handle?
- In an LRU cache, why must the map store the node rather than the index or the value?
- What happens to the LRU invariant if a `set` on an existing key pushes a second node instead of moving the first?
- Josephus with a circular list is O(nk). When would an order-statistics tree be better?

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 10 — linked lists, stacks, queues, and sentinels.
- Sedgewick & Wayne, *Algorithms*, Chapter 1.3 — bags, queues, and stacks.
- Knuth, *The Art of Computer Programming*, Volume 1, Section 2.2.5 — circular lists and Josephus.
- Chapter 10 continues with array-backed stacks, queues, and deques, where the cost model flips back to contiguous memory.
