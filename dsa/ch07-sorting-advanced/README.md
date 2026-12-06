# 07 · Sorting, advanced

> The O(n²) sorts taught the vocabulary. The sorts in this chapter are the ones that ship: merge, quick, heap, counting, and radix — plus the engineering that decides which one a library picks.

Chapter 06 measured comparisons, swaps, and stability on tiny arrays. This chapter raises the stakes. Merge sort gives a guaranteed $n\log n$ bound and stability. Quicksort is usually faster in practice but needs a partition that survives duplicates and a pivot rule that survives sorted input. Heapsort gives an in-place worst-case bound. Counting and radix sort leave the comparison model entirely and can beat $\Omega(n\log n)$ when the keys allow it.

The goal is not to memorize five implementations. It is to be able to defend a choice in review: what input shape, what memory budget, what stability requirement, and what happens on adversarial data.

## Why this chapter

- **The lower bound is real.** Comparison sorts cannot do better than $\Omega(n\log n)$ in the worst case, and merge/heap sort meet it. Knowing why sharpens every later complexity argument.
- **Average case is not worst case.** Quicksort's expected $n\log n$ hides a quadratic worst case. The pivot rule and the partition scheme are the difference between a library and an outage.
- **Stability is a product requirement.** Merge and counting sort preserve equal-key order; quick and heap sort do not.
- **The model can change.** Counting and radix sort inspect keys instead of comparing them, so the lower bound does not apply.

You should leave this chapter able to:

- implement merge, 3-way quicksort, heapsort, counting sort, and radix sort;
- explain why merge sort is stable and quicksort is not;
- choose a pivot rule and a cutoff, and say what each protects against;
- state the exact conditions under which counting or radix sort applies;
- read a comparison/write count and identify which algorithm produced it.

## Merge sort

Merge sort splits the array in half, sorts both halves, and merges two sorted runs. The merge takes from the left run on ties, which is exactly what makes the sort stable.

```ts
function merge(a: T[], lo: number, mid: number, hi: number, buf: T[]): void {
  let i = lo, j = mid, out = lo;
  while (i < mid && j < hi) {
    if (compare(a[i], a[j]) <= 0) buf[out++] = a[i++];
    else buf[out++] = a[j++];
  }
  while (i < mid) buf[out++] = a[i++];
  while (j < hi) buf[out++] = a[j++];
  for (let k = lo; k < hi; k++) a[k] = buf[k];
}
```

Top-down merge sort uses $O(\log n)$ recursion depth and $O(n)$ auxiliary space. The comparison count is between roughly $n\log_2 n - n + 1$ and $n\log_2 n$ for random input; the demo shows it inside that band.

Bottom-up merge sort removes the recursion but keeps the buffer. Both versions are stable and both are $\Theta(n\log n)$ in every case, which is why merge sort is the safe choice when you cannot tolerate a bad input.

## Quicksort and the 3-way partition

Quicksort partitions around a pivot, then recursively sorts the two sides. The textbook two-way partition puts every equal element on one side, so an array of identical keys degenerates to $n$ levels of recursion and $\Theta(n^2)$ comparisons. The **3-way partition** groups `< pivot`, `= pivot`, `> pivot` and recurses only on the outer two groups.

```ts
let less = lo, scan = lo, greater = hi;
while (scan < greater) {
  const order = compare(a[scan], pivot);
  if (order < 0) swap(a, less++, scan++);
  else if (order > 0) swap(a, scan, --greater);
  else scan++;
}
// now [lo, less) < pivot, [less, greater) = pivot, [greater, hi) > pivot
```

Two more engineering details matter:

- **Pivot choice.** First-element pivots are quadratic on sorted input. Median-of-three is cheap and removes the common adversarial case. Randomized pivots remove the rest, at the cost of a random source. This implementation uses median-of-three.
- **Cutoff.** Below roughly 12 elements, insertion sort beats quicksort's overhead. Introsort does exactly this, and also switches to heapsort if recursion gets too deep. That combination gives quicksort's speed with an $O(n\log n)$ worst-case guard.

The demo's counter shows the difference directly: all-equal input costs about $n$ comparisons, not $n^2/2$.

## Heapsort

Heapsort views the array as a binary heap. It builds a max-heap in $O(n)$, then repeatedly swaps the root to the end and sifts the new root down. The heap is implicit: children of index `i` are `2i+1` and `2i+2`, so no pointers are needed.

Heapsort is $\Theta(n\log n)$ in every case, in place, and **not stable** because the heap operations move equal elements across each other. Its constants are worse than a good quicksort on modern caches, but its worst-case guarantee is why introsort keeps it as a fallback.

## Leaving the comparison model: counting sort

A comparison sort learns order only by asking `compare(a, b)`. If the keys are small non-negative integers, you can index an array by the key instead.

```ts
const counts = new Array(maxKey + 1).fill(0);
for (const item of items) counts[key(item)]++;
// prefix sums turn counts into starting slots
for (const item of items) output[starts[key(item)]++] = item;
```

Counting sort is stable if the output pass runs left to right and the prefix sums are computed correctly. It is $\Theta(n + k)$ time and $\Theta(k)$ extra space, where $k$ is the key range. If $k$ is huge, the counts array dominates and the sort is a bad idea.

## Radix sort

Radix sort handles wider integer keys by sorting one digit at a time, least significant digit first. Each pass is a stable counting sort on a single digit. Stability is the whole trick: if the previous pass ordered the lower digits, the current pass keeps that order among equal current digits.

With base $b$ and $d$ digits, radix sort is $\Theta(d(n+b))$. For 32-bit integers, base 256 needs four passes and a 256-entry count array, which is why implementations use bytes rather than decimal digits. The algorithm is not comparison-based, so it is not subject to the $\Omega(n\log n)$ bound.

Counting and radix sort require **non-negative integer keys**. This implementation throws a `RangeError` on negative or non-integer keys rather than silently producing garbage.

## Stability and engineering

| Sort | Worst case | Average | Space | Stable | Notes |
| --- | --- | --- | --- | --- | --- |
| Merge | `n log n` | `n log n` | `n` | yes | safe default; stable |
| Quick (3-way) | `n²` | `n log n` | `log n` stack | no | fastest in practice |
| Heap | `n log n` | `n log n` | `1` | no | worst-case guard |
| Counting | `n + k` | `n + k` | `k` | yes | small integer keys |
| Radix | `d(n + b)` | `d(n + b)` | `n + b` | yes | fixed-width integer keys |

Production sorts are hybrids:

- **Introsort** (C++ `std::sort`): quicksort, switch to heapsort past a depth limit, insertion sort below a cutoff.
- **Timsort** (Python, Java objects): find natural runs, extend them with insertion sort, merge with a stack. Stable and excellent on partly sorted data.
- **pdqsort**: pattern-defeating quicksort, which detects common patterns and chooses a pivot strategy accordingly.

The lesson is not "write your own sort". It is that every library sort has a model, a stability guarantee, and a worst case, and you should know which one you are relying on.

## Invariants

- **Merge:** before each merge, both halves are sorted; after it, the merged range is sorted and is a permutation of the inputs.
- **Quick:** after partitioning, `[lo, less)` is `< pivot`, `[less, greater)` equals the pivot, and `[greater, hi)` is `> pivot`. The equal block never recurses.
- **Heap:** the array satisfies `a[parent] >= a[child]` for every child; after extraction, the heap property holds on the reduced range.
- **Counting/radix:** the output is stable; equal keys appear in input order.
- **All:** output is a permutation of input. A sort that loses or duplicates an element can still look sorted.

## Complexity

For `n` elements, key range `k`, radix base `b`, and `d` digits:

- merge: $\Theta(n\log n)$ comparisons, $\Theta(n)$ extra space;
- quick: expected $\Theta(n\log n)$, worst $\Theta(n^2)$; 3-way makes duplicate-heavy input $\Theta(n)$;
- heap: $\Theta(n\log n)$ comparisons and swaps, $O(1)$ extra space;
- counting: $\Theta(n+k)$ time and space;
- radix: $\Theta(d(n+b))$ time, $\Theta(n+b)$ space.

The counter in this chapter separates comparisons from writes because the two value sorts perform zero comparisons and many writes. A single "operations" number would hide the entire point.

## Exercises

Open `exercises/ch07.ts`.

1. **`mergeSort`** — stable top-down merge with an auxiliary buffer. Emit `divide`, `compare`, `merge`, and a final `done`.
2. **`quickSort`** — median-of-three pivot, 3-way partition, insertion cutoff, recurse on the smaller side. Emit `pivot`, `swap`, `partition`, and `done`.
3. **`heapSort`** — build a max-heap in place, extract maxima to the end. Emit `sift`, `build`, `extract`, and `done`.
4. **`countingSort`** — stable, non-negative integer keys, prefix sums, `RangeError` outside the model.
5. **`radixSort`** — LSD passes with a configurable base, stable at every pass, same key validation.

```bash
npm run test:exercises -- ch07
```

The suite checks correctness against native sort, stability on tagged records, the all-equal quick case, the merge comparison band, and radix correctness for several bases.

### Self-check

- Why does merge sort stay stable if the merge takes from the left run on ties, and what breaks if it takes from the right?
- Show a five-element input on which a first-element quicksort pivot is quadratic, then explain how median-of-three changes it.
- Why is heapsort's worst case $n\log n$ even though quicksort's is not?
- Counting sort is $\Theta(n+k)$. What happens when $k$ is $10^9$ and $n$ is $10^3$?
- Radix sort is stable per pass. Why is that a correctness requirement rather than a nicety?
- What does introsort do when quicksort's recursion gets too deep, and why is that better than continuing?

## Further reading

- Sedgewick & Wayne, *Algorithms*, Chapters 2.2–2.4 — merge, quick, and priority queues.
- Cormen et al., *Introduction to Algorithms*, Chapters 2, 6, 7, 8 — heapsort, quicksort, and sorting in linear time.
- Musser, "Introspective Sorting and Selection Algorithms" — the introsort paper.
- Peters, "Timsort" — the hybrid used by Python and Java.
- Chapter 08 continues with binary bounds and linear-time selection, which reuse the partition idea.
