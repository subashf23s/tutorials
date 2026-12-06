# 10 · Stacks, queues & deques

> A stack is a policy, not an array. Once you separate the policy from the representation, the same interface can be a ring, a linked list, or two stacks facing each other.

Chapter 09 built linked nodes. This chapter goes back to arrays, because most production stacks and queues are contiguous. The interesting part is not the interface — push, pop, enqueue, dequeue are all one-liners — but the representation choices that make a bounded queue wrap instead of shift, and the augmented stacks and deques that answer extra questions in O(1).

Four structures, four lessons:

- a **ring buffer** shows how modular arithmetic replaces shifting;
- a **two-stack queue** shows amortization without a new data structure;
- a **min-stack** shows an auxiliary invariant that makes a query O(1);
- a **monotonic deque** shows how discarding candidates early turns O(nk) into O(n).

## Why this chapter

- **Bounded buffers are everywhere.** Logs, audio, packet queues, and producer/consumer channels all need a fixed capacity and a clear full policy.
- **Amortized cost is not average cost.** The two-stack queue has one O(n) dequeue and O(1) amortized dequeues; that distinction matters in latency-sensitive code.
- **Augmentation is a pattern.** The min-stack stores one extra value per element. The same idea powers augmented trees in later chapters.
- **Deques beat rescanning.** Sliding-window maximum is the smallest example of a monotonic structure that ships in real code.

You should leave this chapter able to:

- implement a wrapping ring buffer with a clear full/empty policy;
- explain the amortized argument for a two-stack queue;
- maintain a minimum through pushes and pops, including duplicates;
- implement sliding-window maximum with a monotonic deque;
- choose between a ring, a linked queue, and a growable array for a workload.

## Ring buffers

A queue backed by an array can shift every element on dequeue, which is O(n). A ring buffer keeps a fixed array plus two indices:

```
head  -> oldest element
count -> how many slots are in use
end   = (head + count) % capacity
```

Push writes at `end` and increments `count`; pop reads at `head`, clears the slot, and advances `head` modulo capacity. Neither operation moves another element.

```ts
push(value: T): boolean {
  if (this.count === this.capacity) return false;
  this.data[(this.head + this.count) % this.capacity] = value;
  this.count++;
  return true;
}
```

The full policy is a design decision. This implementation **rejects** a push when full and returns `false`. The alternative — overwrite the oldest element — is a different structure (a circular history buffer), and silently losing data is a bug waiting to happen. Pick one and document it.

Capacity must be at least one and an integer. A zero-capacity ring makes `% capacity` meaningless, so the constructor throws `RangeError`.

## Queues from two stacks

A stack reverses order. Two stacks reverse it twice:

- `enqueue` pushes onto the **inbox**;
- `dequeue` pops from the **outbox**;
- when the outbox is empty, pop everything from the inbox into it, reversing the order.

The worst-case dequeue is O(n). The amortized cost is O(1): each element moves from inbox to outbox at most once, and the total number of moves over any sequence of operations is at most the number of enqueues.

```ts
dequeue(): T | undefined {
  if (this.outbox.length === 0) {
    while (this.inbox.length > 0) this.outbox.push(this.inbox.pop()!);
  }
  return this.outbox.pop();
}
```

This is the cleanest amortized argument in the course. There is no resizing, no doubling, and no probabilistic assumption: count the transfers and the bound is immediate. The demo exposes the transfer counter so you can watch it grow by at most one per element.

## Min-stack

A stack that also answers `getMin()` in O(1) stores a second stack of the minimum **so far**. On push, append the new value to the min stack if it is less than or equal to the current minimum. On pop, pop the min stack when the popped value equals its top.

Duplicates are the trap. If you push `1, 2, 1` and store only one `1` in the min stack, popping the second `1` removes the minimum while the first `1` is still present. Storing the minimum per element, duplicates included, makes pop O(1) and correct.

The space cost is O(n) extra in the worst case (a decreasing sequence pushes every value onto the min stack). A more compact encoding stores counts or deltas, but the two-stack version is what you should be able to write from memory.

## Monotonic deque and sliding-window maximum

Given an array and window size `k`, return the maximum of every window. The brute-force scan is O(nk). The monotonic deque is O(n):

- keep indices in a deque, with values **decreasing** from front to back;
- before inserting index `i`, pop smaller values from the back — they can never be the maximum while `i` is in the window;
- pop the front when it falls out of the window (`front <= i - k`);
- once the first full window is complete, the front is the answer.

```ts
while (deque.length > head && values[deque[deque.length - 1]!]! <= values[index]!) deque.pop();
deque.push(index);
while (deque.length > head && deque[head]! <= index - k) head++;
if (index >= k - 1) output.push(values[deque[head]!]!);
```

The `head` index avoids O(n) `shift()` calls. Each index enters once and leaves once, so the total work is linear even though the inner `while` can pop many elements in one step.

The deque is the first **monotonic** structure in the course. Chapter 25 returns to the same idea for two-pointer windows, and monotonic stacks appear again in histogram and next-greater problems.

## Invariants

- **Ring:** `0 <= count <= capacity`; `head` is in `[0, capacity)`; logical order is `data[(head + i) % capacity]` for `i` in `[0, count)`; `isFull` is `count === capacity`.
- **Two-stack queue:** outbox top is the front, inbox top is the back; logical order is outbox reversed followed by inbox; each element transfers at most once.
- **Min-stack:** the min stack is non-increasing from bottom to top; its top equals the minimum of the values stack; every pop restores the previous minimum.
- **Monotonic deque:** values at deque indices are strictly decreasing; indices are increasing; the front is the maximum of the current window; every index older than `i - k` is gone.

## Complexity

For `n` elements and window size `k`:

| Structure / operation | Time | Space |
| --- | --- | --- |
| Ring push/pop/peek | O(1) | O(capacity) |
| Two-stack enqueue | O(1) | O(n) |
| Two-stack dequeue | O(n) worst, O(1) amortized | O(n) |
| Min-stack push/pop/getMin | O(1) | O(n) |
| Sliding-window maximum | O(n) | O(k) |
| Brute-force window maximum | O(nk) | O(1) |

The min-stack's space is the price of the O(1) query. The ring's capacity is the price of no reallocation; a growable array queue trades that for amortized doubling.

## Exercises

Open `exercises/ch10.ts`.

1. **`RingBuffer`** — fixed capacity, wrap-around push/pop, `start`/`end`, `toArray`, `clear`, and a rejected push when full.
2. **`TwoStackQueue`** — inbox/outbox, `peek`, `toArray`, and a `transfers` counter that proves the amortized bound.
3. **`MinStack`** — values plus a minimum stack that handles duplicates; `push`, `pop`, `peek`, `getMin`, `toArray`.
4. **`slidingWindowMax`** — monotonic deque of indices with a head cursor.
5. **`slidingWindowMaxQuadratic`** — the brute-force version, used by tests and the demo as a reference.

```bash
npm run test:exercises -- ch10
```

The suite checks the ring against an array model under random operations, the queue's transfer count, the min-stack against a scan (including duplicates), and the deque against the quadratic scan on random inputs.

### Self-check

- Why does `head = (head + 1) % capacity` work without clearing the old slot? What bug appears if you do not clear it in a language with references?
- A ring buffer rejects a push when full. What are the two other policies, and which one does a logging buffer usually want?
- Prove that the two-stack queue does at most `n` transfers after `n` enqueues.
- Why does the min-stack need `<=` on push rather than `<`?
- In the monotonic deque, why is it safe to discard smaller values from the back?
- What changes if the window maximum must also report the index of the maximum?

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 10 — stacks, queues, and linked-list representations.
- Sedgewick & Wayne, *Algorithms*, Chapter 1.3 — resizing arrays, stacks, and queues.
- Chapter 13 builds heaps on top of arrays, reusing the implicit-index arithmetic from the ring buffer.
- Chapter 25 returns to monotonic deques for sliding-window problems with more complex state.
