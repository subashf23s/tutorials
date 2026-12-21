# Searching and sorting

Searching finds an item, and sorting arranges items in order. They're linked: sorting first is what makes the fast search (binary search) possible.

## Part 1: Searching

### Linear search

Check items one by one. It works on any list, sorted or not.

```python
def linear_search(a, target):
    for i, x in enumerate(a):
        if x == target:
            return i
    return -1
```

**O(n) time, O(1) space.** This is what `x in list` and `list.index(x)` do internally.

### Binary search

On a **sorted** list, compare with the middle element and throw away half each step.

```python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))   # 3
```

**O(log n) time, O(1) space.** A million items take about 20 steps.

**Recursive version:**
```python
def bs_rec(a, target, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if a[mid] == target:
        return mid
    if a[mid] < target:
        return bs_rec(a, target, mid + 1, hi)
    return bs_rec(a, target, lo, mid - 1)
```

### Binary search variants (the useful ones)

**First position where `a[i] >= target`** (lower bound). Many problems reduce to this.
```python
def lower_bound(a, target):
    lo, hi = 0, len(a)             # hi is len(a), not len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
```

Python has this built in:
```python
import bisect
a = [1, 2, 2, 2, 5]
bisect.bisect_left(a, 2)    # 1  (first 2)
bisect.bisect_right(a, 2)   # 4  (just past last 2)
bisect.insort(a, 3)         # insert while keeping sorted
```

Count of a value in a sorted list: `bisect_right(a, x) - bisect_left(a, x)`.

**Binary search on the answer:** when a yes/no check is monotonic ("works for x" implies "works for every larger x"), you can binary search over possible answers instead of over a list.
```python
def min_speed_to_finish(piles, hours):     # Koko eating bananas
    def can_finish(speed):
        return sum((p + speed - 1) // speed for p in piles) <= hours
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_finish(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
```

**Rotated sorted array** (e.g. `[4,5,6,1,2,3]`): one half is always sorted, so check which half and whether the target lies in it.

## Part 2: Sorting overview

| Algorithm | Best | Average | Worst | Space | Stable? |
|---|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(k) | Yes |
| Radix | O(d(n + k)) | O(d(n + k)) | O(d(n + k)) | O(n + k) | Yes |

**Stable** means equal items keep their original relative order. That matters when sorting records by one field after another. Counting sort's `k` is the value range, and radix sort's `d` is the number of digits.

## Part 3: The simple O(n²) sorts

### Bubble sort

Repeatedly swap adjacent items that are out of order. The largest value "bubbles" to the end each pass.

```python
def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:            # already sorted: stop early
            break
    return a
```

The `swapped` flag makes the best case O(n) on sorted input. Mostly of teaching value.

### Selection sort

Find the minimum of the unsorted part and swap it into place.

```python
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
    return a
```

Always O(n²) comparisons, but only **O(n) swaps**, which is useful when writes are expensive.

### Insertion sort

Grow a sorted section on the left, inserting each new item into its correct spot (like sorting playing cards in your hand).

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]       # shift larger items right
            j -= 1
        a[j + 1] = key
    return a
```

Fast on **small or nearly sorted** data (O(n) when already sorted). That's why real library sorts switch to it for small chunks.

## Part 4: The O(n log n) sorts

### Merge sort

Divide and conquer: split in half, sort each half recursively, **merge** the two sorted halves.

```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    return merge(left, right)

def merge(l, r):
    out, i, j = [], 0, 0
    while i < len(l) and j < len(r):
        if l[i] <= r[j]:           # <= keeps it stable
            out.append(l[i]); i += 1
        else:
            out.append(r[j]); j += 1
    out.extend(l[i:])
    out.extend(r[j:])
    return out
```

There are log n levels of splitting, and each level does O(n) merging work, so **O(n log n) in every case**. It needs O(n) extra space. It's also the natural choice for linked lists and for data too big for memory.

### Quick sort

Pick a **pivot**, partition so smaller items go left and larger go right, then sort each side recursively.

Simple version (easy to read, uses extra memory):
```python
def quick_sort_simple(a):
    if len(a) <= 1:
        return a
    pivot = a[len(a) // 2]
    less = [x for x in a if x < pivot]
    equal = [x for x in a if x == pivot]
    more = [x for x in a if x > pivot]
    return quick_sort_simple(less) + equal + quick_sort_simple(more)
```

In-place version (Lomuto partition, random pivot):
```python
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo < hi:
        p = partition(a, lo, hi)
        quick_sort(a, lo, p - 1)
        quick_sort(a, p + 1, hi)
    return a

def partition(a, lo, hi):
    r = random.randint(lo, hi)
    a[r], a[hi] = a[hi], a[r]          # random pivot to the end
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]          # pivot into its final spot
    return i
```

Average O(n log n), very fast in practice thanks to cache-friendly in-place work. The **worst case is O(n²)** when pivots are consistently terrible (e.g. always picking the first item of an already sorted list). A random pivot makes that vanishingly unlikely.

**Quickselect:** the same partition idea finds the kth smallest element in O(n) average, without fully sorting.

## Part 5: Non-comparison sorts

Comparison sorts can't beat O(n log n). These two avoid comparing items by exploiting the structure of the data (integers in a limited range).

### Counting sort

Count how many times each value occurs, then rebuild the list.

```python
def counting_sort(a):
    if not a:
        return a
    lo, hi = min(a), max(a)
    count = [0] * (hi - lo + 1)
    for x in a:
        count[x - lo] += 1
    out = []
    for i, c in enumerate(count):
        out.extend([i + lo] * c)
    return out

print(counting_sort([4, 2, 2, 8, 3, 3, 1]))   # [1, 2, 2, 3, 3, 4, 8]
```

O(n + k) where k is the range of values. It's great for small ranges (ages, scores, digits) and terrible when k is huge, since a list of ten values from 0 to a billion would need a billion slots.

The version above just rebuilds numbers, so stability doesn't show. For sorting *records* by key, use the stable form with prefix sums, which radix sort needs:

```python
def counting_sort_by(a, key, k):
    """Stable sort of a by key(x), where key(x) is in range(k)."""
    count = [0] * k
    for x in a:
        count[key(x)] += 1
    for i in range(1, k):
        count[i] += count[i - 1]        # count[i] = items with key <= i
    out = [None] * len(a)
    for x in reversed(a):               # go backwards to keep stability
        count[key(x)] -= 1
        out[count[key(x)]] = x
    return out
```

### Radix sort

Sort integers digit by digit, from least significant to most, using a **stable** sort (counting sort) for each digit.

```python
def radix_sort(a):                      # non-negative integers
    if not a:
        return a
    exp = 1
    while max(a) // exp > 0:
        a = counting_sort_by(a, lambda x: (x // exp) % 10, 10)
        exp *= 10
    return a

print(radix_sort([170, 45, 75, 90, 802, 24, 2, 66]))
# [2, 24, 45, 66, 75, 90, 170, 802]
```

O(d · (n + 10)), where d is the digit count of the largest number. It's excellent for large sets of fixed-width numbers (IDs, phone numbers), but it needs the extra memory and only works on integer-like keys. Stability of each pass is what makes it correct.

## Part 6: What Python actually uses

```python
a = [5, 2, 9, 1]
a.sort()                      # in place, returns None
b = sorted(a)                 # new list, works on any iterable
sorted(a, reverse=True)
sorted(words, key=len)                         # sort by a key
sorted(people, key=lambda p: (p["age"], p["name"]))   # multiple keys
```

Python uses **Timsort**: a hybrid of merge sort and insertion sort that finds already-sorted runs in your data. It's O(n log n) worst case, O(n) on already-sorted input, and stable. In real code, use `sorted()` and `.sort()`. Writing your own is for learning and interviews.

Because it's stable, you can sort by several fields by sorting on the least important one first, though a tuple key is simpler.

## Choosing a sort

| Situation | Pick |
|---|---|
| Real code | `sorted()` / `.sort()` |
| Tiny or nearly sorted data | Insertion |
| Need guaranteed O(n log n), stability, or linked lists | Merge |
| General in-memory arrays, speed matters | Quick |
| Integers in a small range | Counting |
| Many fixed-width integers or strings | Radix |
| Only need the top k or kth item | Heap or quickselect, not a full sort |

## Common mistakes

1. Using binary search on unsorted data.
2. Off-by-one errors in `lo`, `hi` and `mid` (decide once whether `hi` is inclusive or exclusive, and stick with it).
3. Infinite loops from `lo = mid` instead of `mid + 1`.
4. `a = a.sort()`, which sets `a` to `None`.
5. Quick sort with a fixed pivot on sorted input (O(n²) and deep recursion).
6. Counting sort on data with a huge value range.
7. Radix sort with an unstable inner sort, or with negative numbers unhandled.

## Practice

1. Count how many comparisons binary search makes on a list of 1,000 items, worst case.
2. Find the first and last position of a value in a sorted list with duplicates.
3. Search in a rotated sorted array.
4. Find the square root of n (integer part) using binary search.
5. Implement insertion sort on a linked list.
6. Count inversions in a list using merge sort (modify the merge step).
7. Sort colours (values 0, 1, 2) in one pass with three pointers (the Dutch national flag).
8. Find the kth largest element using quickselect.
9. Time all of your sorts on 1,000, 10,000 and 100,000 random numbers with `time.perf_counter()` and watch the O(n²) ones fall behind.

Try these first, and I can review your solutions. The natural next topic is **dynamic programming and backtracking**, which builds directly on recursion and hashing.