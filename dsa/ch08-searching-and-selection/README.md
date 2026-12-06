# 08 · Searching & selection

> Binary search is not "find the value". It is "find the boundary". Once you see it that way, duplicates, insertion points, and range counts all fall out of the same loop.

Chapter 01 used binary search to find an exact index. That version is the easy case. Real code usually asks a boundary question: where does this value start, where does it end, how many copies are there, and where would a missing value be inserted? This chapter builds those primitives, then turns to the harder problem of finding the $k$-th smallest element without sorting.

The two halves share an idea: discard a region you can prove is irrelevant. Binary search discards half the array per comparison. Quickselect discards a partition per step. Median of medians chooses a pivot that guarantees the discarded region is never too small.

## Why this chapter

- **Off-by-one is the default bug.** Half-open bounds and `lowerBound`/`upperBound` eliminate most of it.
- **Duplicates change the question.** `indexOf` on a sorted array with a million equal keys might return any of them; a range query needs both ends.
- **Selection is not sorting.** Finding the median of a billion values does not require ordering the other 999,999,999.
- **Worst-case linear selection exists.** Median of medians is slower in practice than quickselect, but it has a guarantee, and the proof is a useful template.

You should leave this chapter able to:

- implement lower and upper bound with half-open intervals;
- derive first/last occurrence and range counts from them;
- explain why `binarySearch` and `lowerBound` are different functions;
- implement quickselect with a 3-way partition;
- explain the median-of-medians recurrence and its constant factor;
- choose between quickselect and a full sort for a given workload.

## Binary search as a boundary problem

Use a half-open interval `[low, high)`. The invariant is:

> Everything before `low` is known to be too small; everything at or after `high` is known to be large enough.

```ts
function lowerBound(a: T[], target: T): number {
  let low = 0, high = a.length;
  while (low < high) {
    const mid = low + ((high - low) >> 1);
    if (compare(a[mid], target) < 0) low = mid + 1;
    else high = mid;
  }
  return low;
}
```

The loop ends with `low === high`, the first index whose value is `>= target`. It returns `a.length` when every element is smaller, which is a valid insertion point rather than a special case.

`upperBound` changes `< 0` to `<= 0` and returns the first index whose value is `> target`. The two functions differ by one comparison operator, and that operator is the difference between "first copy" and "one past the last copy".

```ts
count(target)          = upperBound(target) - lowerBound(target)
first(target)          = lowerBound(target), if that index is equal
last(target)           = upperBound(target) - 1, if that index is equal
insertionPoint(target) = lowerBound(target)
```

An exact-match search can return any index in a duplicate run. That is fine for a membership test and wrong for a range query.

## Binary search variants and pitfalls

- **Midpoint overflow.** `(low + high) / 2` overflows in fixed-width languages; `low + (high - low) / 2` does not.
- **Inclusive bounds.** `while (low <= high)` with `high = mid - 1` is correct but easier to get wrong. Prefer half-open.
- **Unsorted input.** Binary search on unsorted data is not "approximate"; it is undefined. Assert sortedness in tests, not in production hot loops.
- **Comparator consistency.** A comparator that is not a strict weak ordering can make any search loop misbehave.

The counter in this chapter shows the comparison count for a 1024-element array: at most 11, because $2^{10} < 1024 \le 2^{11}$.

## The selection problem

Given an array and an index $k$, return the value that would be at position $k$ if the array were sorted. Sorting solves it in $O(n\log n)$; selection can do it in expected $O(n)$.

**Quickselect** reuses the partition from quicksort:

1. choose a pivot;
2. partition into `<`, `=`, `>`;
3. if $k$ lands in the equal block, return the pivot;
4. otherwise recurse into the one side that contains $k$.

Only one side is explored, so the expected work is

$$
n + \frac{n}{2} + \frac{n}{4} + \dots = 2n.
$$

With a bad pivot the recurrence is $n + (n-1) + \dots = \Theta(n^2)$. Median-of-three and a 3-way partition make the common bad cases unlikely, but they do not give a worst-case guarantee.

## Median of medians

Median of medians (BFPRT) chooses a pivot with a guaranteed rank:

1. split the range into groups of five;
2. sort each group and take its median;
3. recursively select the median of those medians;
4. partition around it and recurse into one side.

Each group's median has at least two elements below and two above it, so the chosen pivot has a bounded rank. At least 30% of the elements are on each side of the pivot, which gives

$$
T(n) \le T(n/5) + T(7n/10) + O(n) = O(n).
$$

The constant is larger than quickselect's: group sorting and the extra recursion cost real comparisons. For `n = 512`, the demo shows the gap. The value of the algorithm is the guarantee, not the speed.

## Invariants

- **lowerBound:** `a[i] < target` for all `i < result`; `a[i] >= target` for all `i >= result`. The result is in `[0, n]`.
- **upperBound:** `a[i] <= target` for all `i < result`; `a[i] > target` for all `i >= result`.
- **First/last:** they return `-1` exactly when the target is absent, never a boundary index that happens to be out of range.
- **Partition:** after partitioning, the equal block is exactly the set of elements equal to the pivot, and the outer blocks satisfy the order relation.
- **Selection:** the returned value has exactly `k` elements smaller than it (counting duplicates correctly).

## Complexity

For `n` elements:

| Operation | Time | Extra space |
| --- | --- | --- |
| lower/upper bound | `O(log n)` | `O(1)` |
| first/last/count | `O(log n)` | `O(1)` |
| quickselect (expected) | `O(n)` | `O(1)` |
| quickselect (worst) | `O(n²)` | `O(1)` |
| median of medians | `O(n)` worst | `O(n)` for medians |

The median-of-medians recursion is usually written with an explicit array of medians, hence the extra space. It can be done in place with more bookkeeping, but the teaching version keeps the recurrence visible.

## Exercises

Open `exercises/ch08.ts`.

1. **`lowerBound`** — half-open interval, first index `>= target`.
2. **`upperBound`** — first index `> target`.
3. **`firstOccurrence` / `lastOccurrence`** — derive from the bounds and validate the candidate.
4. **`countOccurrences`** — `upper - lower`, with a fast zero when the target is absent.
5. **`quickSelect`** — 3-way partition, median-of-three, recurse only into the side containing `k`.
6. **`medianOfMedians`** — groups of five, sort each group, recurse on the medians, partition.

```bash
npm run test:exercises -- ch08
```

The suite checks boundary cases (empty array, absent values, all duplicates), agreement with a linear scan, selection against a sorted copy, and linear comparison bands on deterministic input.

### Self-check

- Why does `lowerBound` return an index in `[0, n]` rather than `[0, n-1]`?
- On an array of 1000 copies of `7`, what do `lowerBound(7)`, `upperBound(7)`, and `count(7)` return?
- Why does quickselect recurse into only one side, and what does that do to the recurrence?
- Show the group decomposition that makes median of medians discard at least 30% of the elements.
- Quickselect has a quadratic worst case. When would you still choose it over median of medians?
- How would you find the median of a stream without storing the stream?

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 9 — medians and order statistics, including the BFPRT proof.
- Sedgewick & Wayne, *Algorithms*, Chapter 1.1 and 2.3 — binary search and partitioning.
- Bentley, *Programming Pearls*, Column 4 — binary search variants and the cost of off-by-one bugs.
- Chapter 09 moves from contiguous indexing to linked structures, where the cost model changes completely.
