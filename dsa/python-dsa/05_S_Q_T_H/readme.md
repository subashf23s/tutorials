# Stacks, queues, trees and heaps

The first two are about **order of access**, and the last two are about **hierarchy**. Heaps are trees stored in a list.

## Part 1: Stacks (LIFO: last in, first out)

Think of a pile of plates: you add and remove at the top only. A Python list already works as a stack.

```python
stack = []
stack.append(1)     # push, O(1)
stack.append(2)
stack[-1]           # peek -> 2, O(1)
stack.pop()         # pop -> 2, O(1)
```

**Where stacks show up:** undo, the call stack (recursion), the browser back button, bracket matching, expression evaluation.

**Valid parentheses**
```python
def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

print(is_valid("{[()]}"))   # True
print(is_valid("(]"))       # False
```

**Min stack** (get the minimum in O(1)): store the running minimum with each item.
```python
class MinStack:
    def __init__(self):
        self.items = []                 # (value, min_so_far)

    def push(self, x):
        m = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, m))

    def pop(self):
        return self.items.pop()[0]

    def get_min(self):
        return self.items[-1][1]
```

**Monotonic stack:** next greater element for each item, in O(n).
```python
def next_greater(nums):
    res = [-1] * len(nums)
    stack = []                          # indices waiting for a greater value
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            res[stack.pop()] = x
        stack.append(i)
    return res

print(next_greater([2, 1, 5, 3]))   # [5, 5, -1, -1]
```
Each index is pushed and popped at most once, so it's O(n) despite the nested loop.

## Part 2: Queues (FIFO: first in, first out)

Like a line at a ticket counter: add at the back, remove from the front.

Don't use `list.pop(0)`, which is O(n). Use `collections.deque`, where both ends are O(1).

```python
from collections import deque

q = deque()
q.append(1)         # enqueue
q.append(2)
q.popleft()         # dequeue -> 1
q[0]                # peek -> 2
```

**Your own queue on a linked list** (reusing the `Node` idea from before):
```python
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

class Queue:
    def __init__(self):
        self.head = self.tail = None

    def enqueue(self, v):               # O(1)
        node = Node(v)
        if self.tail:
            self.tail.next = node
        else:
            self.head = node
        self.tail = node

    def dequeue(self):                  # O(1)
        if not self.head:
            raise IndexError("queue is empty")
        v = self.head.value
        self.head = self.head.next
        if not self.head:
            self.tail = None
        return v
```

**Where queues show up:** task scheduling, buffering, and **breadth-first search** (BFS), which you'll see below.

**Variants worth knowing:** `deque` as a double-ended queue (add and remove at both ends), the circular queue (fixed-size buffer), and the **priority queue** (a heap, in Part 4).

## Part 3: Trees

A tree is nodes connected by parent-to-child links, with one **root** and no cycles. In a **binary tree**, each node has at most two children.

```
        8
       / \
      3   10
     / \    \
    1   6    14
```

Vocabulary: **root** (top), **leaf** (no children), **height** (longest path down), **depth** (distance from root), **subtree** (any node and its descendants).

```python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

### Traversals

**Depth-first (DFS)** uses recursion, which is the call stack doing the work:

```python
def inorder(root):                  # left, node, right
    out = []
    def dfs(n):
        if not n:
            return
        dfs(n.left)
        out.append(n.val)
        dfs(n.right)
    dfs(root)
    return out
```

- **Preorder:** node, left, right (copying a tree)
- **Inorder:** left, node, right (gives sorted order on a BST)
- **Postorder:** left, right, node (deleting a tree, computing sizes)

To get them, move the `out.append(n.val)` line before or after the two recursive calls.

**Breadth-first (BFS)** goes level by level using a queue:
```python
def level_order(root):
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):         # process exactly one level
            n = q.popleft()
            level.append(n.val)
            if n.left:
                q.append(n.left)
            if n.right:
                q.append(n.right)
        res.append(level)
    return res
```

All traversals are O(n) time. Space is O(h) for DFS (h = height) and O(w) for BFS (w = max width).

### Classic recursive tree problems

```python
def height(n):
    return 0 if not n else 1 + max(height(n.left), height(n.right))

def count_nodes(n):
    return 0 if not n else 1 + count_nodes(n.left) + count_nodes(n.right)

def invert(n):
    if not n:
        return None
    n.left, n.right = invert(n.right), invert(n.left)
    return n
```

The recipe is always: handle `None` (base case), solve the left and right subtrees, combine.

### Binary search tree (BST)

Rule: for every node, everything in its left subtree is smaller and everything in its right subtree is larger. That makes search work like binary search.

```python
def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def search(root, val):
    while root:
        if val == root.val:
            return root
        root = root.left if val < root.val else root.right
    return None

def is_bst(n, lo=float("-inf"), hi=float("inf")):
    if not n:
        return True
    if not (lo < n.val < hi):
        return False
    return is_bst(n.left, lo, n.val) and is_bst(n.right, n.val, hi)
```

Checking only a node against its immediate children is a common mistake. Every node must fit the range set by *all* its ancestors, which is why `lo` and `hi` are passed down.

| BST operation | Balanced | Worst case (a sorted insert order makes a "linked list") |
|---|---|---|
| Search / insert / delete | O(log n) | O(n) |

Self-balancing trees (AVL, red-black) fix the worst case. In practice you rarely build them yourself.

## Part 4: Heaps

A heap is a **complete binary tree** where every parent is ≤ its children (**min-heap**) or ≥ its children (**max-heap**). It gives you the smallest (or largest) item instantly, and it's the standard way to build a **priority queue**.

Because the tree is complete, it's stored in a plain list with no node objects:

```
index:   0  1  2  3  4  5
value:  [1, 3, 2, 7, 4, 5]

        1
       / \
      3   2
     / \  /
    7  4 5

parent of i  = (i - 1) // 2
left child   = 2*i + 1
right child  = 2*i + 2
```

### Python's `heapq` (a min-heap)

```python
import heapq

h = []
heapq.heappush(h, 5)        # O(log n)
heapq.heappush(h, 1)
heapq.heappush(h, 3)
h[0]                        # peek smallest -> 1, O(1)
heapq.heappop(h)            # remove smallest -> 1, O(log n)

nums = [5, 2, 8, 1]
heapq.heapify(nums)         # turn a list into a heap in O(n)
```

**Max-heap trick:** push negated values.
```python
h = []
for x in [5, 1, 8]:
    heapq.heappush(h, -x)
largest = -heapq.heappop(h)   # 8
```

**Priority queue with tuples:** items compare by first element.
```python
tasks = []
heapq.heappush(tasks, (2, "write report"))
heapq.heappush(tasks, (1, "fix bug"))
print(heapq.heappop(tasks))   # (1, 'fix bug')
```

### Build your own min-heap

```python
class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):                  # O(log n)
        self.a.append(x)
        self._up(len(self.a) - 1)

    def pop(self):                      # O(log n)
        a = self.a
        a[0], a[-1] = a[-1], a[0]
        top = a.pop()
        if a:
            self._down(0)
        return top

    def _up(self, i):                   # bubble up while smaller than parent
        a = self.a
        while i > 0:
            p = (i - 1) // 2
            if a[p] <= a[i]:
                break
            a[p], a[i] = a[i], a[p]
            i = p

    def _down(self, i):                 # sink down while larger than a child
        a, n = self.a, len(self.a)
        while True:
            l, r, s = 2 * i + 1, 2 * i + 2, i
            if l < n and a[l] < a[s]:
                s = l
            if r < n and a[r] < a[s]:
                s = r
            if s == i:
                break
            a[i], a[s] = a[s], a[i]
            i = s
```

### Heap problems

**Kth largest element:** keep a min-heap of size k. The root is the answer.
```python
def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return h[0]                  # O(n log k)

print(kth_largest([3, 2, 1, 5, 6, 4], 2))   # 5
```

**Top k frequent items:**
```python
from collections import Counter

def top_k_frequent(nums, k):
    count = Counter(nums)
    return heapq.nlargest(k, count.keys(), key=count.get)
```

**Heap sort idea:** heapify, then pop n times, giving O(n log n).

## Complexity cheat sheet

| Structure | Access | Search | Insert | Delete |
|---|---|---|---|---|
| Stack | O(n) | O(n) | O(1) push | O(1) pop |
| Queue (`deque`) | O(n) | O(n) | O(1) | O(1) |
| Binary tree (unordered) | O(n) | O(n) | O(n) | O(n) |
| BST (balanced) | n/a | O(log n) | O(log n) | O(log n) |
| Heap | O(1) peek min | O(n) | O(log n) | O(log n) pop min |

## Which one to reach for

- Need the most recent item first, or matching and undoing → **stack**
- Need fairness in order, or level-by-level exploration → **queue**
- Need ordered data with fast search and insert → **BST**
- Need repeated "give me the smallest or largest" → **heap**
- Need the top k of something → **heap of size k**

## Common mistakes

1. Using `list.pop(0)` as a queue (use `deque`).
2. Popping from an empty stack or queue without checking.
3. Forgetting that `heapq` is a **min**-heap only.
4. Validating a BST by comparing only parent and child.
5. Forgetting the base case (`None`) in tree recursion.
6. Treating `heap[1]` as the second smallest. Only `heap[0]` is guaranteed.

## Practice

1. Evaluate a postfix expression like `"3 4 + 2 *"` using a stack.
2. Implement a queue using two stacks.
3. Compute the daily temperatures problem (days until a warmer day) with a monotonic stack.
4. Find the maximum depth of a binary tree, then check whether it's balanced.
5. Print a tree's right-side view (the last node of each BFS level).
6. Find the lowest common ancestor of two nodes in a BST.
7. Merge k sorted lists using a heap.
8. Find the running median of a stream (two heaps: a max-heap for the lower half and a min-heap for the upper half).

Try them first, and I can check your solutions. Natural next topics are **graphs** (BFS and DFS on general networks, Dijkstra using a heap) or **sorting and binary search**.