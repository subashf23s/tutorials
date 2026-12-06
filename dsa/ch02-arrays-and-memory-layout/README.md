# 02 · Arrays & memory layout

> An array is not a list with fast indexing. It is a promise about where the bytes live — and that promise is why it is fast.

An array of `n` values occupies one contiguous block. If the element size is `w` bytes and the block starts at address `a`, the address of element `i` is

$$
\operatorname{addr}(i) = a + i \cdot w.
$$

That is the whole trick. One multiplication and one addition give you the address, whether `i` is 0 or 10 million. A linked list cannot do this: to reach element `i` it must follow `i` pointers, and each hop is a potential cache miss.

This chapter builds a growable array from scratch, counts its copies, and then uses a small cache model to show why *order of access* matters as much as *number of accesses*.

## Why this chapter

Almost every structure later in the course is layered on arrays: heaps, hash buckets, adjacency lists, segment trees, ring buffers. If the array layer is wrong, everything above it inherits the bug.

You should leave this chapter able to:

- state the index arithmetic and its cost;
- implement growth and shrinkage without losing amortized O(1) `push`;
- explain the difference between length and capacity;
- predict when row-major traversal beats column-major and measure it;
- read a cache-line model and say what it does and does not capture.

## Contiguous memory and the cache

Processors do not read single bytes from DRAM. They read **cache lines**, typically 64 bytes. When you touch `matrix[row][0]`, the hardware fetches the whole line containing it. If the next access is `matrix[row][1]`, it is probably in the same line or the next one — a cache hit. If the next access is `matrix[row + 1][0]`, it is far away — a miss.

Row-major storage lays a 2-D array out as

```text
row 0:  a00 a01 a02 ... a0(m-1)
row 1:  a10 a11 a12 ... a1(m-1)
...
```

so sweeping a row is sequential, while sweeping a column jumps by `m` elements each step. For an `m × m` matrix:

- row-major traversal touches each cache line once per line of 64 bytes and then reuses it;
- column-major traversal touches a new line on nearly every access and revisits old lines after they have been evicted.

Same number of element accesses, wildly different number of memory transfers. This is why "O(n²)" can hide a 5–10× constant factor, and why cache-aware layout is a real engineering decision, not micro-optimization trivia.

The model in `src/systems/cache-sim.ts` is deliberately small: `cacheLines` slots, each holding `lineSize` consecutive elements, with LRU replacement. It is not a real cache — no associativity, no prefetching, no write-back. It is a **counting model** for the access-order effect, and it is honest about that.

## Building a dynamic array

A fixed array cannot grow. A dynamic array keeps three numbers:

- `count` — how many elements are live;
- `capacity` — how many slots the allocation has;
- the backing buffer itself.

`push` writes at `data[count]` and increments. When `count === capacity`, it allocates a larger buffer, copies the live elements, and swaps the buffer in.

### Why doubling, not +1

If the new capacity is `capacity + 1`, every push after the first few copies the entire array. Total work for `n` pushes:

$$
1 + 2 + 3 + \dots + n = \frac{n(n+1)}{2} = \Theta(n^2).
$$

If the new capacity is `2 · capacity`, resizes happen at sizes $1, 2, 4, \dots, n/2$, and total copying is

$$
1 + 2 + 4 + \dots + \frac{n}{2} < n.
$$

Total work is under $2n$ writes, so the **amortized** cost per push is O(1). The worst-case cost of a single push is still O(n); amortized does not mean "never slow".

### Why shrink at 25%, not 50%

If the array halves when it becomes half full, a push/pop pair right at the boundary can trigger a resize on every operation — the classic **thrashing** bug. Shrinking at 25% leaves a gap:

```ts
if (count === capacity) grow();          // double
if (capacity > 8 && count <= capacity / 4) shrink(); // halve
```

After a shrink to `capacity / 2`, the array is at 50% load, and it takes another quarter-capacity of pops before the next shrink. Both operations are O(1) amortized.

The reference implementation grows by 2× and shrinks by 2× at 25%, with a floor of 8 slots so tiny arrays do not resize constantly.

### Insert and remove are the expensive ones

`insert(i, value)` must shift `count - i` elements right; `remove(i)` must shift `count - i - 1` elements left. Both are O(n) worst case, O(1) at the end. This is the trade-off that linked lists and gap buffers exist to address — see Chapter 09.

The shift loops are also where the counter earns its keep: an insert at index 0 into a 1,000-element array performs 1,000 writes, while an append performs one. Same API, different cost model.

## Invariants

The exercises are graded against these:

- `0 ≤ count ≤ capacity` at all times.
- `data[0 .. count)` holds the live elements in order; slots `[count, capacity)` are unused.
- `capacity` is always at least 1.
- After `push`, `count` increased by exactly one and no live element changed position.
- After `remove(i)`, the old `data[i]` is returned and elements after it shift left by one; `count` decreased by one.
- Resize copies exactly `count` live elements and changes nothing else.

A resize is the only operation allowed to change `capacity`. If capacity changes during a `get`, the invariant is broken.

## Complexity

| Operation | Time | Notes |
| --- | --- | --- |
| `get(i)` / `set(i)` | O(1) | bounds check plus address arithmetic |
| `push` | O(1) amortized, O(n) worst | copy on growth |
| `pop` | O(1) amortized | may shrink |
| `insert(i)` | O(n − i) | shifts the suffix right |
| `remove(i)` | O(n − i) | shifts the suffix left |
| `indexOf(x)` | O(n) | linear scan |
| `toArray()` | O(n) | copies the live prefix |
| space | O(capacity) | capacity is within a constant factor of count |

The memory bound is the part people forget. With 2× growth and 2× shrink at 25%, capacity stays between roughly `count` and `4 · count`, so the array never wastes more than about 4× the live data.

## Cache model, with numbers

Take a 32 × 32 matrix of 4-byte integers, 8 cache lines of 8 elements each (64 elements of cache — deliberately tiny, so the effect is visible):

- Row-major: 1,024 accesses, 128 misses, 896 hits. Every line is used eight times in a row.
- Column-major: 1,024 accesses, close to 1,024 misses, almost no hits. Each step jumps four lines, and by the time the column wraps around, the early lines are gone.

The demo in this chapter steps through both orders one access at a time and colours each cell by hit or miss. The counts are what the tests assert; the animation is there to make the pattern legible.

One caution: this model explains **relative** behaviour, not absolute timings. Real hardware has multiple cache levels, associativity, prefetchers, and out-of-order execution. When a real benchmark disagrees with the model, the model is usually missing a level — not wrong about the direction.

## Exercises

Open `exercises/ch02.ts`.

1. **`DynamicArray`** — implement the class with `length`, `capacity`, `loadFactor`, `stats`, `get`, `set`, `push`, `pop`, `insert`, `remove`, `indexOf`, and `toArray`. Grow at 100% load by doubling; shrink at 25% load by halving, never below 8. Count copies in `stats.copies`, growths in `stats.grows`, shrinks in `stats.shrinks`.
2. **`createDynamicArray`** — a factory so tests can construct the class without relying on a particular export shape.
3. **`simulateTraversal`** — count hits, misses, and accesses for row or column order under the LRU line model. Return zeros for an empty matrix.

```bash
npm run test:exercises -- ch02
```

### Self-check

- Why does `push` stay O(1) amortized if capacity triples instead of doubles? What changes in the constant?
- A `remove(0)` in a loop over `n` elements costs how much in total? Which structure would make it cheaper, and what does that structure give up?
- Why can column-major traversal have the same access count and still be much slower?
- What happens to the growth/thrash argument if shrink triggers at 50% load?

## Further reading

- Bjarne Stroustrup, *The C++ Programming Language*, §4.6 — `vector` growth policies in a real standard library.
- Ulrich Drepper, *What Every Programmer Should Know About Memory* — still the best long-form treatment of the cache hierarchy.
- Mike Acton, "Data-Oriented Design and C++" — layout as the primary performance decision.
- Chapter 37 revisits this model at the scale of disks and B-tree pages.
