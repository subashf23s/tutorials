# 06 · Sorting basics

> A sort is a sequence of comparisons and moves. The three quadratic sorts in this chapter are not useful algorithms; they are three different cost profiles you need to recognize.

Insertion, selection, and bubble sort all run in O(n²) worst case, and on a modern machine none of them should sort a large array. But they are not interchangeable. Insertion sort is adaptive and stable, selection sort minimizes writes, bubble sort detects sorted input — and each property shows up as a different number in the operation counter.

This chapter is about reading those numbers and connecting them to the algorithm's structure. The next chapter covers the sorts that actually ship.

## Why this chapter

Sorting is the canonical setting for cost models:

- comparisons versus swaps are different resources;
- input order changes the cost of one algorithm and not another;
- stability is a correctness property, not a performance one;
- the $n\log n$ lower bound is a statement about the comparison model.

You should leave this chapter able to:

- implement the three sorts and count exactly what each does;
- predict comparison and swap counts from the input shape;
- explain stability and construct an unstable example;
- say why insertion sort is the right base case for a hybrid sort;
- distinguish adaptive, in-place, stable, and online properties.

## The comparison model

A comparison sort may inspect elements only by comparing pairs. It may move them, but it learns about order only through `compare(a, b) < 0`, `=== 0`, `> 0`.

There are $n!$ possible input orders, and a correct sort must distinguish all of them. A binary decision tree with $k$ comparisons has at most $2^k$ leaves, so

$$
2^k \ge n! \quad\Longrightarrow\quad k \ge \lceil \log_2(n!) \rceil = \Omega(n\log n).
$$

Merge sort and heapsort meet this bound up to constants; comparison sorts cannot beat it. To go faster you must leave the model: counting sort and radix sort inspect the values themselves (Chapter 07).

The three sorts here are all $\Theta(n^2)$ in the worst case, far above the bound. Their value is pedagogical and, for very small `n`, practical.

## Insertion sort

```ts
for (let i = 1; i < n; i++) {
  const key = a[i];
  let j = i - 1;
  while (j >= 0 && compare(a[j], key) > 0) {
    a[j + 1] = a[j];
    j--;
  }
  a[j + 1] = key;
}
```

Invariant: before iteration `i`, `a[0 .. i)` is sorted and contains the original first `i` elements. Each iteration inserts `a[i]` into that prefix by shifting larger elements right.

Cost depends on how far each key travels, which is the number of **inversions** in the input — pairs `(p, q)` with `p < q` but `a[p] > a[q]`.

- Already sorted: one comparison per element, no shifts. $\Theta(n)$.
- Reversed: element `i` travels `i` positions. $\Theta(n^2)$ comparisons and shifts.
- Random: about half the pairs are inverted, so $\Theta(n^2)$ expected.

For `n = 16`, sorted input performs exactly 15 comparisons; reversed performs $1 + 2 + \dots + 15 = 120$.

Insertion sort is:

- **stable** — it shifts only when `a[j] > key`, so equal keys keep their relative order;
- **adaptive** — cost tracks inversions;
- **online** — it can sort a stream as elements arrive;
- **in-place** — O(1) extra space.

That combination is why hybrid sorts use insertion sort for small runs. Timsort finds natural runs and merges them; introsort switches to insertion sort below a threshold (often 16–32 elements). The quadratic term is irrelevant at that size, and the low constant wins.

## Selection sort

```ts
for (let i = 0; i < n - 1; i++) {
  let min = i;
  for (let j = i + 1; j < n; j++) {
    if (compare(a[j], a[min]) < 0) min = j;
  }
  if (min !== i) swap(a[i], a[min]);
}
```

Invariant: after iteration `i`, `a[0 .. i]` holds the `i+1` smallest elements in sorted order.

Selection sort always performs exactly

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

comparisons, regardless of input order. It performs at most `n - 1` swaps, which is the smallest number of writes among the three. That matters when writes are expensive — flash memory, persistent data, objects with side effects — and it is the one reason to remember it.

It is **not stable** in the swap-based form. Example:

```text
[2a, 2b, 1]
```

The minimum is `1`; swapping it with `2a` produces `[1, 2b, 2a]`. The two equal keys changed order. An array-based implementation can be made stable by shifting instead of swapping, at the cost of more writes.

## Bubble sort

```ts
let end = n;
let swapped = true;
while (swapped && end > 1) {
  swapped = false;
  for (let i = 0; i < end - 1; i++) {
    if (compare(a[i], a[i + 1]) > 0) {
      swap(a[i], a[i + 1]);
      swapped = true;
    }
  }
  end--;
}
```

Invariant: after each pass, the largest remaining element is at `a[end - 1]`. The early-exit flag stops when a pass makes no swaps, which detects a sorted array.

Cost:

- sorted: one pass, `n - 1` comparisons, 0 swaps, $\Theta(n)$;
- reversed: $n(n-1)/2$ comparisons and the same number of swaps, $\Theta(n^2)$;
- random: $\Theta(n^2)$ expected.

Bubble sort is stable (it swaps only on strict `>`), in-place, and adaptive with the flag. It is still the slowest of the three in practice because it moves elements one position at a time and touches memory constantly. It survives in teaching because its invariant is the easiest to see.

## Stability

A sort is **stable** if elements that compare equal keep their input order. That matters when you sort by one key after another:

```ts
// sort by name, then by department
employees.sort(byName);
employees.sort(byDepartment); // stable: names stay ordered within a department
```

Insertion and bubble sort are stable. Selection sort as written is not. Merge sort is stable if the merge takes from the left run on ties. Quicksort is not stable in its usual in-place form. Heapsort is not stable.

If you need stability and O(n log n), merge sort is the straightforward answer; Timsort is the production version.

## Invariants

- **Insertion:** `a[0 .. i)` is sorted before iteration `i`; after the shift loop, `a[j + 1]` is the correct slot for `key`.
- **Selection:** `a[0 .. i]` contains the smallest `i + 1` elements in order after iteration `i`.
- **Bubble:** after pass `p`, the last `p` elements are the `p` largest, sorted.
- **Common:** the output is a permutation of the input — no element is lost or duplicated.

The permutation invariant is worth asserting in tests. A bug that overwrites an element can still produce a sorted array of the wrong length or with a duplicated value.

## Complexity

For `n` elements:

| Sort | Best comparisons | Average | Worst | Swaps (worst) | Stable | Adaptive | Extra space |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Insertion | `n - 1` | `n²/4` | `n(n-1)/2` | `n(n-1)/2` | yes | yes | O(1) |
| Selection | `n(n-1)/2` | `n(n-1)/2` | `n(n-1)/2` | `n - 1` | no | no | O(1) |
| Bubble | `n - 1` | `n²/2` | `n(n-1)/2` | `n(n-1)/2` | yes | yes | O(1) |

"Average" here assumes a uniformly random permutation. The exact expected inversion count is $n(n-1)/4$, which is why insertion sort averages about half the comparisons of its worst case.

The counter in this chapter separates comparisons from swaps for a reason: selection sort's comparison count is boring but its write count is excellent, and a table with only one column hides that.

## When to use which

- **Insertion sort:** small arrays (roughly `n < 32`), nearly sorted data, online input, stable base case in a hybrid.
- **Selection sort:** writes are much more expensive than comparisons, or `n` is tiny and simplicity wins. Rare.
- **Bubble sort:** never in production. Use it to teach invariants and early exit.
- **Anything larger:** merge sort, quicksort, heapsort, or a library hybrid — Chapter 07.

A useful rule: if you are about to write a sort by hand, first check whether the platform's sort is stable, what its worst case is, and whether your comparator is consistent. Most "my sort is faster" claims are measurement errors.

## Exercises

Open `exercises/ch06.ts`.

1. **`insertionSort`** — sort in place, return the same array. Use the supplied comparator; emit trace events for `pick`, `compare`, `shift`, `place`, and a final `done`.
2. **`selectionSort`** — exact `n(n-1)/2` comparisons, at most `n - 1` swaps, trace `min` and `swap` events.
3. **`bubbleSort`** — early exit on a clean pass, trace `compare`, `swap`, and `done`.

```bash
npm run test:exercises -- ch06
```

The suite checks correctness against native sort, stability on tagged records, and exact operation counts on sorted and reversed inputs. If a count is off by one, look at the loop bound, not the counter.

### Self-check

- Why does insertion sort perform only 15 comparisons on a sorted array of 16 elements, while selection sort performs 120?
- Construct a three-element array where selection sort changes the order of two equal keys.
- Bubble sort with early exit is O(n) on sorted input. Why is it still O(n²) on an array with one element out of place at the end?
- Which sort would you choose for a 20-element array that is already almost sorted, and why?
- Why is "stable" a correctness property rather than a performance one?
- What does the $\Omega(n\log n)$ lower bound assume, and how do counting and radix sort escape it?

## Further reading

- Sedgewick & Wayne, *Algorithms*, Chapter 2 — the three elementary sorts and their properties.
- Cormen et al., *Introduction to Algorithms*, Chapter 2 — insertion sort and loop invariants.
- Tim Peters, "Timsort" — the hybrid that replaced these in Python and Java.
- Chapter 07 continues with merge, quick, heap, counting, and radix sort.
