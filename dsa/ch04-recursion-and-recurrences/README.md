# 04 · Recursion & recurrences

> Recursion is not a style. It is a cost structure, and you can read that structure off a tree.

A recursive function calls itself with smaller inputs. The shape of those calls — how many, how deep, how much work per node — determines the running time. For naive Fibonacci, the call tree is a near-complete binary tree of exponential size. For merge sort, it is a balanced tree with linear work per level. Same technique, different tree, different complexity.

This chapter makes that difference countable. You will measure call counts, stack depth, and memoized versus naive work, then evaluate the divide-and-conquer recurrence directly.

## Why this chapter

Recursion is where complexity analysis stops being a table lookup and becomes an argument. Three skills matter:

- **Draw the recursion tree.** Count nodes and work per level.
- **Name the recurrence.** $T(n) = aT(n/b) + f(n)$ is the template behind divide and conquer.
- **Know the stack.** Recursion depth is memory, and deep recursion is a crash, not a slowdown.

These skills carry into dynamic programming (Chapter 23), backtracking (Chapter 22), tree traversals (Chapter 11), and every divide-and-conquer algorithm in the course.

## The recursion tree

For naive Fibonacci:

```ts
function fib(n) {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
```

`fib(5)` calls `fib(4)` and `fib(3)`; `fib(4)` calls `fib(3)` and `fib(2)`; and so on. The same subproblem is solved many times. The number of calls satisfies

$$
C(n) = 1 + C(n-1) + C(n-2), \qquad C(0) = C(1) = 1.
$$

That is the Fibonacci recurrence shifted, so $C(n) = 2F(n+1) - 1 = \Theta(\varphi^n)$ with $\varphi \approx 1.618$. At $n = 20$ it is already 21,891 calls; at $n = 40$ it is over 300 million. The *result* is small, but the *work* is exponential.

Memoization collapses the tree. Cache each `fib(k)` the first time it is computed; every later call is a lookup. Now each subproblem is solved once, so there are $n + 1$ entries and $O(n)$ calls:

```ts
function fib(n) {
  const memo = new Array(n + 1).fill(-1);
  function solve(k) {
    if (k < 2) return k;
    if (memo[k] >= 0) return memo[k];
    return (memo[k] = solve(k - 1) + solve(k - 2));
  }
  return solve(n);
}
```

The recursion tree becomes a path, and the exponential becomes linear. This is the entire idea of dynamic programming: **memoization is a promise that each state is visited once**. When that promise holds, the complexity is "number of states × work per state".

### Stack depth

Recursion depth is not the same as call count. `fib(n)` has exponentially many calls but reaches depth $n$; the stack only holds one path at a time. For `n = 100000`, the time may be hopeless but the stack is also guaranteed to overflow in most runtimes.

A recursive function that recurses once per element has depth O(n). Node's default stack handles roughly 10⁴ frames, so an O(n) recursion over a million items fails even if the algorithm is linear. Convert to iteration or an explicit stack when depth is input-controlled.

The `maxStackDepth` helper in this chapter returns the maximum frame depth for the naive recursion: exactly `n` for `fib(n)`, because the left spine goes `n, n-1, ..., 0`.

## Recurrences

A divide-and-conquer algorithm splits a problem of size $n$ into $a$ subproblems of size $n/b$, spending $f(n)$ work to split and combine:

$$
T(n) = a\,T\!\left(\frac{n}{b}\right) + f(n), \qquad T(1) = \Theta(1).
$$

The recursion tree has $\log_b n$ levels. Level $k$ has $a^k$ nodes, each doing $f(n/b^k)$ work, so total work is

$$
T(n) = \sum_{k=0}^{\log_b n} a^k f\!\left(\frac{n}{b^k}\right).
$$

Three regimes:

| Case | Condition | Result | Example |
| --- | --- | --- | --- |
| leaves dominate | $a > b^d$ for $f(n) = \Theta(n^d)$ | $\Theta(n^{\log_b a})$ | naive matrix multiply |
| balanced | $a = b^d$ | $\Theta(n^d \log n)$ | merge sort, $a=2,b=2,d=1$ |
| root dominates | $a < b^d$ | $\Theta(n^d)$ | binary search, $a=1,b=2,d=0$ |

This is the master theorem in the form you will actually use. For merge sort: $T(n) = 2T(n/2) + \Theta(n)$, so $a = 2$, $b = 2$, $d = 1$, balanced, $T(n) = \Theta(n\log n)$. For binary search: $T(n) = T(n/2) + \Theta(1)$, so $a=1$, $b=2$, $d=0$, root dominates, $T(n) = \Theta(\log n)$.

The helper `recurrenceCost(a, b, n, work)` evaluates the sum directly by recursion, with `T(1) = work(1)`. It is a calculator, not a proof: it assumes the split is exact and ignores floors. Use it to sanity-check a closed form, then prove the closed form separately.

### Why floors rarely matter

Real splits are `floor(n/2)` and `ceil(n/2)`, not exact halves. The recursion tree becomes slightly unbalanced, but the height is still $\Theta(\log n)$ and the work per level changes by at most a constant factor. The master theorem holds up to constant factors for these variants. What can change the answer is an uneven split like $T(n) = T(n-1) + T(1) + \Theta(n)$, which is quadratic, not linearithmic. That is quicksort's worst case, and Chapter 07 deals with it.

## Invariants

- **Naive Fibonacci:** `fib(n)` equals the mathematical $F_n$, and the call count satisfies the same recurrence as the algorithm.
- **Memoized Fibonacci:** once `solve(k)` returns, `memo[k]` holds $F_k$ and is never recomputed.
- **Recurrence evaluator:** `recurrenceCost` returns exactly the sum of `work` over all nodes of the recursion tree, with `work(1)` at the leaves.
- **Stack depth:** the maximum depth equals the longest root-to-leaf path, not the number of calls.

The memo invariant is the one to check when a DP solution is mysteriously slow: a cache that is written but never read, or keyed by the wrong state, turns linear back into exponential with no error message.

## Complexity

| Algorithm | Recurrence | Time | Space (stack) |
| --- | --- | --- | --- |
| naive Fibonacci | $C(n)=1+C(n-1)+C(n-2)$ | $\Theta(\varphi^n)$ | O(n) |
| memoized Fibonacci | $T(n)=T(n-1)+O(1)$ | O(n) | O(n) |
| iterative Fibonacci | loop | O(n) | O(1) |
| binary search | $T(n)=T(n/2)+O(1)$ | O(log n) | O(log n) recursive, O(1) iterative |
| merge sort | $T(n)=2T(n/2)+O(n)$ | O(n log n) | O(n) auxiliary, O(log n) stack |
| naive matrix multiply | $T(n)=8T(n/2)+O(n^2)$ | O(n³) | O(log n) |

The space column is the one that bites in production. An O(n log n) sort with O(log n) stack and O(n) buffer is fine; an O(n) recursion with depth n is a crash waiting for the wrong input.

## Exercises

Open `exercises/ch04.ts`.

1. **`fibonacciNaive`** — the exponential version, for measurement.
2. **`fibCallCount`** — return the exact number of calls, without running the exponential computation.
3. **`maxStackDepth`** — the deepest frame reached by the naive recursion.
4. **`fibonacciMemo`** — memoized; increment `stats.calls` once per `solve` invocation.
5. **`fibonacciIter`** — two-variable iteration, O(1) space.
6. **`recurrenceCost`** — evaluate $T(n) = aT(\lfloor n/b \rfloor) + \text{work}(n)$, with `T(1) = work(1)`.
7. **`recurrenceLevels`** — the number of levels in the recursion tree, counting the leaf level.

```bash
npm run test:exercises -- ch04
```

Numeric checks worth doing by hand: `fibCallCount(10) = 177`, `recurrenceCost(2, 2, 8, n => n) = 32`, `recurrenceCost(2, 2, 8, () => 1) = 15`. If your implementation disagrees, draw the tree for `n = 4` and count.

### Self-check

- Why is the call count of naive Fibonacci not $2^n$, even though the tree looks binary?
- Memoization changes the recursion tree but not the recurrence for a single call. Which recurrence describes the memoized version, and why?
- Binary search and merge sort both halve the input. Why does one get a log factor and the other not?
- A function recurses to depth 50,000 on a 100,000-element input. What happens before the algorithm finishes, and how do you fix it without changing the asymptotic time?
- Give a recurrence whose tree is unbalanced enough to break the master theorem's conclusion.

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 4 — recurrences, recursion trees, and the master theorem.
- Sedgewick & Wayne, *Algorithms*, §2.3 and §2.4 — merge sort and its recurrence in context.
- Abelson & Sussman, *Structure and Interpretation of Computer Programs*, Chapter 1 — recursive versus iterative processes.
- Chapter 23 picks up where memoization leaves off: state design and tabulation.
