# Time and space complexity (Big O)

Big O describes how an algorithm's **running time** (time complexity) or **memory use** (space complexity) grows as the input size `n` grows. It ignores constants and small terms, so `3n + 10` is just **O(n)**.

## The common classes, fastest to slowest

| Big O | Name | Example |
|---|---|---|
| O(1) | Constant | `d["key"]`, `lst[0]`, `stack.append(x)` |
| O(log n) | Logarithmic | Binary search |
| O(n) | Linear | One loop over a list |
| O(n log n) | Linearithmic | `sorted()`, merge sort |
| O(n²) | Quadratic | Nested loops |
| O(2ⁿ) | Exponential | Naive recursive Fibonacci |

For n = 1,000,000, O(n) is about a million steps, O(n²) is a trillion, and O(log n) is about 20.

## Recognising each one in code

**O(1): the work doesn't depend on n**
```python
def first(lst):
    return lst[0]
```

**O(n): one pass**
```python
def total(lst):
    s = 0
    for x in lst:      # runs n times
        s += x
    return s
```

**O(n²): a loop inside a loop**
```python
def has_duplicate(lst):
    for i in range(len(lst)):
        for j in range(i + 1, len(lst)):
            if lst[i] == lst[j]:
                return True
    return False
```

**O(log n): the problem halves each step**
```python
def binary_search(lst, target):      # lst must be sorted
    lo, hi = 0, len(lst) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if lst[mid] == target:
            return mid
        elif lst[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

**O(n) with a set: the same duplicate check, faster**
```python
def has_duplicate_fast(lst):
    seen = set()
    for x in lst:
        if x in seen:       # O(1) lookup
            return True
        seen.add(x)
    return False
```

You traded O(n) extra memory for a speedup from O(n²) to O(n). This **time vs space trade-off** comes up constantly.

## Space complexity

This is the extra memory you use, not counting the input.

```python
def sum_list(lst):       # O(1) space: one variable
    s = 0
    for x in lst:
        s += x
    return s

def doubled(lst):        # O(n) space: builds a new list
    return [x * 2 for x in lst]
```

Recursion uses space too: each call sits on the call stack, so recursing n levels deep costs O(n) space.

## Rules of thumb

1. **Drop constants:** O(2n) → O(n).
2. **Keep the dominant term:** O(n² + n) → O(n²).
3. **Sequential steps add:** a loop then another loop is O(n + n) = O(n).
4. **Nested steps multiply:** a loop inside a loop is O(n × n) = O(n²).
5. **Different inputs, different letters:** looping over two lists is O(a + b), not O(n).
6. Big O usually describes the **worst case**.

## Complexity of what you already know

| Operation | List | Dict / Set |
|---|---|---|
| Access by index / key | O(1) | O(1) |
| Add at end | O(1) | O(1) |
| `x in ...` (search) | **O(n)** | **O(1)** |
| Insert/delete at start | **O(n)** | n/a |
| Sort | O(n log n) | n/a |

For your own structures:
- **Stack** `push`/`pop`: O(1)
- **Linked list** `add` at the tail as written: O(n), because it walks to the end. Storing a `tail` pointer would make it O(1).
- **Queue** built on a list with `pop(0)`: O(n) per dequeue. Use `collections.deque` for O(1).

## Practice

What is the time complexity of each?

```python
# A
for i in range(n):
    print(i)
for j in range(n):
    print(j)

# B
for i in range(n):
    for j in range(n):
        print(i, j)

# C
i = n
while i > 1:
    i = i // 2

# D
def f(n):
    if n == 0:
        return
    f(n - 1)
```

Answers:

- A: O(n)
- B: O(n²)
- C: O(log n)
- D: O(n) time and O(n) space

Next, try timing it yourself with `time.perf_counter()`: run `has_duplicate` and `has_duplicate_fast` on lists of 1,000, 10,000 and 100,000 items and watch the gap grow.

If you want, I can go through sorting and searching algorithms next, or the Big O of trees and graphs.