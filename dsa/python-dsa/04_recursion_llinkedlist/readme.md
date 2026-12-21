# Recursion and linked lists

These two fit together well. A linked list is a **recursive structure**: a list is either empty, or a node followed by a smaller list. That's why recursion feels natural on it.

## Part 1: Recursion

A recursive function calls itself on a **smaller version** of the problem. Every recursive function needs two things:

1. **Base case:** the simplest input, answered directly (this stops the recursion).
2. **Recursive case:** reduce the problem and call yourself.

```python
def factorial(n):
    if n == 0:             # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(4))   # 24
```

### How it runs: the call stack

```
factorial(4)
 → 4 * factorial(3)
       → 3 * factorial(2)
             → 2 * factorial(1)
                   → 1 * factorial(0)
                         → 1          (base case)
```

Each call waits on the stack until the one below it returns, then the answers multiply back up. If you forget the base case, you get `RecursionError` (Python's default limit is about 1000 calls deep).

### Classic examples

**Sum of a list:**
```python
def total(a, i=0):
    if i == len(a):
        return 0
    return a[i] + total(a, i + 1)
```

**Reverse a string:**
```python
def rev(s):
    if s == "":
        return ""
    return rev(s[1:]) + s[0]
```

**Power (fast version, O(log n)):**
```python
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x
```

**Fibonacci: the trap**
```python
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)   # O(2ⁿ): recomputes the same values
```

Fix it with **memoization** (cache results):
```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)   # now O(n)
```

### Recursion complexity

- **Time:** (number of calls) × (work per call). `factorial` makes n calls, so O(n).
- **Space:** the call stack depth. `factorial(n)` uses O(n) space. Fast `power` uses O(log n).

### Recursion vs loops

Anything recursive can be written as a loop. Prefer recursion when the problem is naturally nested (trees, graphs, backtracking, divide and conquer). Prefer loops when depth could be huge, since Python doesn't optimise tail calls.

## Part 2: Linked lists

Recall the node and list classes. We'll build a fuller version.

```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next
```

```
head → [1 | •] → [2 | •] → [3 | None]
```

### Singly linked list with a tail pointer

```python
class LinkedList:
    def __init__(self):
        self.head = None
        self.tail = None
        self.size = 0

    def append(self, value):          # O(1) thanks to tail
        node = Node(value)
        if not self.head:
            self.head = self.tail = node
        else:
            self.tail.next = node
            self.tail = node
        self.size += 1

    def prepend(self, value):         # O(1)
        node = Node(value, self.head)
        self.head = node
        if not self.tail:
            self.tail = node
        self.size += 1

    def find(self, value):            # O(n)
        cur = self.head
        while cur:
            if cur.value == value:
                return cur
            cur = cur.next
        return None

    def remove(self, value):          # O(n)
        prev, cur = None, self.head
        while cur:
            if cur.value == value:
                if prev:
                    prev.next = cur.next
                else:
                    self.head = cur.next
                if cur is self.tail:
                    self.tail = prev
                self.size -= 1
                return True
            prev, cur = cur, cur.next
        return False

    def to_list(self):
        out, cur = [], self.head
        while cur:
            out.append(cur.value)
            cur = cur.next
        return out
```

```python
ll = LinkedList()
for x in [1, 2, 3]:
    ll.append(x)
ll.prepend(0)
ll.remove(2)
print(ll.to_list())   # [0, 1, 3]
```

### Complexity vs a Python list

| Operation | Linked list | Python list |
|---|---|---|
| Access by index | O(n) | **O(1)** |
| Insert/delete at front | **O(1)** | O(n) |
| Append at end | O(1) with tail | O(1) amortized |
| Insert/delete in middle (given the node) | **O(1)** | O(n) |
| Search | O(n) | O(n) |

Linked lists win on cheap insertion and deletion at known positions. They lose on random access and memory (each node carries a pointer). In everyday Python, lists are usually the better choice, but linked lists are a core interview topic and the basis of stacks, queues and graphs.

## Part 3: Classic linked list problems

### 1. Reverse a linked list (iterative)

Three pointers, rewiring `next` as you go. O(n) time, O(1) space.

```python
def reverse(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next      # save
        cur.next = prev     # flip
        prev = cur          # advance
        cur = nxt
    return prev             # new head
```

### 2. Reverse recursively

```python
def reverse_rec(head):
    if head is None or head.next is None:   # base case
        return head
    new_head = reverse_rec(head.next)
    head.next.next = head    # make next node point back
    head.next = None
    return new_head          # O(n) time, O(n) stack space
```

### 3. Find the middle (slow and fast pointers)

```python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
```

When `fast` reaches the end, `slow` is at the middle. O(n) time, O(1) space.

### 4. Detect a cycle (Floyd's algorithm)

```python
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
```

If there's a loop, the fast pointer eventually laps the slow one.

### 5. Merge two sorted lists (recursive)

```python
def merge(a, b):
    if not a: return b
    if not b: return a
    if a.value <= b.value:
        a.next = merge(a.next, b)
        return a
    b.next = merge(a, b.next)
    return b
```

### 6. Remove the nth node from the end

Use two pointers with a gap of n between them.

```python
def remove_nth_from_end(head, n):
    dummy = Node(0, head)        # dummy node simplifies edge cases
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next
```

## Patterns to remember

- **Dummy node:** makes inserting or removing at the head the same as anywhere else.
- **Slow and fast pointers:** middle, cycles, nth from end.
- **Save `next` before you change it**, or you lose the rest of the list.
- **Always check for `None`** before using `.next` or `.value`.
- Draw boxes and arrows on paper. It makes pointer bugs obvious.

## Common mistakes

1. Missing or wrong base case, leading to infinite recursion.
2. Not making the problem smaller on each recursive call.
3. Forgetting to update `tail` or `head` when inserting or removing at the ends.
4. Losing part of the list by overwriting `cur.next` too early.
5. Recomputing the same subproblem (use memoization).

## Practice

1. Write a recursive function that counts the digits of a number.
2. Write a recursive `is_palindrome(s)` for strings.
3. Generate all subsets of a list recursively.
4. Add a `length()` method to `LinkedList` using recursion.
5. Delete the middle node of a linked list.
6. Check whether a linked list is a palindrome (hint: find the middle, reverse the second half, compare).
7. Add two numbers stored as linked lists, digit by digit.
8. Build a `DoublyLinkedList` with `prev` pointers and O(1) removal of a given node.

Next up could be **stacks and queues** (built on linked lists), or **trees**, where recursion really shines. I can also review your solutions to the practice problems.