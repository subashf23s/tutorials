# 01 · Complexity & cost models

> Asymptotic notation is a claim about a model. This chapter builds the model — a deterministic counter — that every later chapter measures against.

Most complexity teaching starts with a graph of curves and ends with "O(n²) is bad". That is close to useless when you have to choose between two implementations on a Tuesday. The useful question is narrower: **which operation dominates this workload, and how does its count grow when the input grows?**

This lab answers that question with counters rather than a stopwatch. Wall-clock timing mixes the algorithm with the JIT, the cache, the CPU governor, and whatever else the test runner was doing. Counted operations are reproducible, so tests can assert on them:

```ts
const counter = new Counter();
binarySearch(sorted, target, counter.comparator(numberComparator), counter);
expect(counter.comparisons).toBeLessThan(64);
```

Nothing in that assertion depends on the machine. That is the point.

## Why this chapter

A cost model is an argument about where the work goes. Two implementations of the same API can differ by an order of magnitude because one of them copies memory and the other does not. You cannot see that difference from a function signature.

By the end of this chapter you should be able to:

- pick the operation that dominates a workload and justify the choice;
- read `O(f(n))` as an upper bound on a *model*, not a promise about milliseconds;
- tell worst, average, and amortized costs apart;
- run a doubling experiment and say what growth class the data supports;
- explain why an O(1) hash lookup can degrade to O(n) without any code changing.

## Measure the right thing

Every algorithm in this course declares what it counts. The `Counter` in `src/core/counter.ts` tracks five channels:

| Channel | What it means |
| --- | --- |
| `comparisons` | calls to a comparator |
| `reads` | elements read from a container |
| `writes` | elements written to a container |
| `swaps` | exchanges of two elements |
| `probes` | hash buckets or slots inspected |

Different algorithms care about different channels. Comparison sorts are interesting in comparisons and swaps. Hash tables are interesting in probes. Dynamic arrays are interesting in writes and copies. A single number would hide exactly the trade-off you are trying to see.

### The doubling experiment

If $T(n)$ is the counted work at input size $n$, the ratio

$$
R(n) = \frac{T(2n)}{T(n)}
$$

classifies the growth empirically. For large $n$:

| Growth | $R(n)$ tends to |
| --- | --- |
| constant, $O(1)$ | $1$ |
| logarithmic, $O(\log n)$ | slightly above $1$ |
| linear, $O(n)$ | $2$ |
| linearithmic, $O(n \log n)$ | slightly above $2$ |
| quadratic, $O(n^2)$ | $4$ |
| cubic, $O(n^3)$ | $8$ |

This is exactly what the chapter demo plots on a log–log axis. A straight line with slope $k$ means polynomial degree $k$; a flat line means the input stopped mattering; a slowly rising line means a logarithm.

Doubling is also a debugging tool. If you believe an implementation is linear and the ratio comes back near 4, the implementation is not linear — or the input generator is not doing what you think.

## Growth classes

The formal definition is worth keeping in your head:

$$
f(n) = O(g(n)) \iff \exists\, c > 0,\ n_0 \ge 0 \text{ such that } f(n) \le c\,g(n) \text{ for all } n \ge n_0.
$$

Three practical consequences follow.

1. **Constants are allowed.** $3n + 40 = O(n)$. For small $n$ the 40 wins, which is why insertion sort beats merge sort on 16 elements.
2. **Lower-order terms are allowed.** $n^2 + 100n = O(n^2)$ eventually, but "eventually" can be far away.
3. **The bound is not tight unless you say so.** $n = O(n^2)$ is true and useless. Use $\Theta$ when you mean tight.

The classes you will meet in this course, in order:

$$
O(1) \subset O(\log n) \subset O(\sqrt{n}) \subset O(n) \subset O(n\log n) \subset O(n^2) \subset O(n^3) \subset O(2^n) \subset O(n!)
$$

The middle of that chain matters most in practice. Going from $O(n^2)$ to $O(n\log n)$ is usually an algorithmic change; going from $O(n\log n)$ to $O(n)$ is usually a constant-factor or memory-hierarchy change.

### Searching lower bound

For a comparison-based search over $n$ sorted elements, each comparison has two outcomes. After $k$ comparisons there are at most $2^k$ leaves in the decision tree, so to distinguish $n+1$ possible answers (one per element plus "absent") you need

$$
2^k \ge n+1 \quad\Longrightarrow\quad k \ge \lceil \log_2(n+1) \rceil.
$$

Binary search achieves this bound, which is why it is the right answer for a static sorted array. Hashing appears to beat it by using a different model: it does not compare against elements, it computes an address. That escape hatch has its own price — space, a hash function, and a worst case that is not logarithmic at all.

## Amortized, average, worst

Three different questions, three different answers.

- **Worst case** bounds every input of size $n$. Useful for latency guarantees.
- **Average case** bounds the expected cost over an input distribution. Only as good as the distribution.
- **Amortized** bounds the total cost of a sequence of operations divided by the number of operations. It makes no distributional assumption.

Dynamic arrays are the standard example. A `push` that triggers a resize costs $O(n)$ because it copies every element. But if capacity doubles, resizes happen at sizes $1, 2, 4, 8, \dots, n$, and the total copying is

$$
1 + 2 + 4 + \dots + \frac{n}{2} < n.
$$

So $n$ pushes cost at most $2n$ writes, and the **amortized** cost per push is O(1) even though the **worst-case** cost of one push is O(n). Chapter 02 counts those copies.

Hashing is the opposite story. Expected O(1) assumes keys spread evenly across buckets. An adversary who knows the hash function can send every key to the same bucket, and then every lookup is O(n). Average case is a statement about the distribution, not about the code.

## Invariants

Complexity analysis only applies to a correct implementation. The invariants below are the ones this chapter's exercises rely on:

- **Linear search:** before iteration `i`, no index `< i` holds the target. On return `i`, all indices `< i` were inspected.
- **Binary search:** before each iteration, if the target exists it lies in the closed interval `[low, high]`. The interval shrinks by at least one element per iteration, so the loop terminates.
- **Doubling ratio:** defined only for a pure function of `n`; a stateful function makes the ratio meaningless.

The binary-search interval invariant is worth repeating to yourself until it is obvious, because every off-by-one bug in binary search is a violation of it.

## Complexity

| Operation | Counted work | Growth |
| --- | --- | --- |
| linear search, hit at `i` | `i + 1` reads and comparisons | O(n) worst |
| linear search, miss | `n` reads and comparisons | O(n) |
| binary search, hit or miss | at most $\lceil \log_2(n+1) \rceil$ comparisons | O(log n) |
| hash lookup, expected | 1 probe plus bucket scan | O(1) expected |
| hash lookup, adversarial | every key in one bucket | O(n) |
| doubling ratio | two measured runs | O(f(n)) data |

Memory is part of the model too. Binary search is O(1) extra space. A hash table is O(n) extra space. An algorithm that is faster but allocates on every call can lose to a slower in-place one once allocation and cache misses are included. Chapters 02 and 37 make that concrete.

## Exercises

Open `exercises/ch01.ts`. The reference implementation lives in `src/algorithms/searching/` and the solution key in `solutions/ch01.ts`.

1. **`linearSearch`** — return the index of the first element equal to `target`, or `-1`. Count every element read, and compare through the supplied comparator so the counter sees every comparison.
2. **`binarySearch`** — search a sorted array. Use `low + ((high - low) >> 1)` rather than `(low + high) / 2`; the latter overflows in fixed-width languages and the habit is worth keeping.
3. **`doublingRatio`** — return $f(2n) / f(n)$, with infinity when $f(n) = 0$.

Run the tests:

```bash
npm run test:exercises -- ch01
```

They fail with `NotImplementedError` until all three are correct. Then compare with:

```bash
npm run test:solutions -- ch01
```

### Self-check

- Why is the worst case of linear search different from its best case, while binary search is $\Theta(\log n)$ in both?
- If `binarySearch` returns the wrong index only for the last element, which half of the interval invariant did you break?
- Why can a doubling ratio near 1 still hide an O(n) algorithm for small inputs?
- Give a workload where an O(n) scan beats an O(1) hash lookup, and say what dominates.

## Further reading

- Sedgewick & Wayne, *Algorithms*, Chapter 1.4 — the doubling experiment as a diagnostic.
- Cormen et al., *Introduction to Algorithms*, Chapter 3 — asymptotic notation done properly.
- Knuth, *The Art of Computer Programming*, Vol. 1 — the origin of the operation-counting habit.
- Bentley, *Programming Pearls*, Column 8 — why asymptotic analysis and engineering sometimes disagree.
