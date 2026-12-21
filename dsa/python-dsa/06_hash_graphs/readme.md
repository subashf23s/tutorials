# Hashing and graphs

These two work together: graphs are usually stored in dictionaries, and "have I visited this node?" is a hash set lookup.

## Part 1: Hashing

A **hash function** turns a key into an integer. A **hash table** uses that integer to pick a slot in an array, so lookups skip the searching. Python's `dict` and `set` are hash tables.

```python
hash("apple") % 8    # index of the slot, e.g. 5
```

### Why it's fast

| Operation | `dict` / `set` | `list` |
|---|---|---|
| Lookup (`x in ...`, `d[k]`) | **O(1)** average | O(n) |
| Insert | O(1) average | O(1) at end |
| Delete | O(1) average | O(n) |

The worst case is O(n) when many keys land in the same slot, but a good hash function makes that very rare.

### Collisions

Two different keys can map to the same slot. There are two standard fixes:

- **Chaining:** each slot holds a small list of entries. This is the one we'll build below.
- **Open addressing:** if the slot is taken, probe other slots until a free one turns up. This is closer to what CPython does.

The **load factor** is items ÷ slots. When it gets too high (around 0.7), the table **resizes**: it doubles the slot count and re-inserts everything. That makes insertion O(1) *amortized*, just like `list.append`.

### What can be a key?

Keys must be **hashable**: immutable, with a stable hash.

```python
d = {}
d["name"] = 1          # str: fine
d[(1, 2)] = 2          # tuple: fine
# d[[1, 2]] = 3        # TypeError: lists are mutable, so unhashable
d[frozenset({1, 2})] = 4   # frozenset: fine
```

Use a tuple when you need coordinates or pairs as keys.

### Build your own hash map (chaining)

```python
class HashMap:
    def __init__(self, capacity=8):
        self.buckets = [[] for _ in range(capacity)]
        self.size = 0

    def _index(self, key):
        return hash(key) % len(self.buckets)

    def put(self, key, value):
        bucket = self.buckets[self._index(key)]
        for i, (k, v) in enumerate(bucket):
            if k == key:                    # key exists: update
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self.size += 1
        if self.size / len(self.buckets) > 0.75:
            self._resize()

    def get(self, key, default=None):
        for k, v in self.buckets[self._index(key)]:
            if k == key:
                return v
        return default

    def remove(self, key):
        bucket = self.buckets[self._index(key)]
        for i, (k, v) in enumerate(bucket):
            if k == key:
                del bucket[i]
                self.size -= 1
                return True
        return False

    def _resize(self):
        old = self.buckets
        self.buckets = [[] for _ in range(len(old) * 2)]
        for bucket in old:
            for k, v in bucket:
                self.buckets[self._index(k)].append((k, v))

m = HashMap()
m.put("a", 1); m.put("b", 2)
print(m.get("a"), m.get("z", "none"))   # 1 none
```

### Handy tools

```python
from collections import Counter, defaultdict

Counter("banana")                  # Counter({'a': 3, 'n': 2, 'b': 1})

groups = defaultdict(list)         # missing key -> empty list automatically
groups["x"].append(1)

d = {}
d["k"] = d.get("k", 0) + 1         # count without a KeyError
```

### Core hashing patterns

**1. Frequency counting**
```python
def first_unique_char(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
```

**2. "Have I seen the complement?"** (two sum, revisited)
```python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
```

**3. Grouping by a canonical key**
```python
def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)   # same letters -> same key
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat']]
```

**4. Prefix sums plus a hash map:** count subarrays that sum to k.
```python
def subarray_sum(nums, k):
    count = prefix = 0
    seen = {0: 1}                       # prefix sum -> how often it occurred
    for x in nums:
        prefix += x
        count += seen.get(prefix - k, 0)   # earlier prefix that leaves sum k
        seen[prefix] = seen.get(prefix, 0) + 1
    return count

print(subarray_sum([1, 2, 3, -1, 1], 3))   # 3
```
O(n), versus O(n²) when checking every subarray.

**5. Set for O(1) membership:** longest consecutive sequence.
```python
def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:              # only start at the beginning of a run
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best

print(longest_consecutive([100, 4, 200, 1, 3, 2]))   # 4
```

### Common mistakes

1. Using a list for repeated membership checks (O(n) each) when a set would do.
2. Mutating an object after using it as a key.
3. Getting a `KeyError` from `d[k]` when `d.get(k)` or `defaultdict` was needed.
4. Modifying a dict while looping over it (`RuntimeError`). Loop over `list(d)` instead.
5. Assuming hash tables are always O(1). It's an *average*, and hashing a long string costs O(length).

## Part 2: Graphs

A graph is **vertices** (nodes) connected by **edges**. It models maps, social networks, dependencies and the web.

- **Directed** (edges have a direction) vs **undirected**
- **Weighted** (edges have costs) vs **unweighted**
- **Cycle:** a path that returns to its start
- A **tree** is a connected graph with no cycles

### Representing a graph

**Adjacency list** (the default choice): a dict mapping each node to its neighbours.

```python
graph = {
    "A": ["B", "C"],
    "B": ["D"],
    "C": ["D"],
    "D": [],
}
```

Build one from an edge list:
```python
def build_graph(edges, directed=False):
    g = defaultdict(list)
    for u, v in edges:
        g[u].append(v)
        if not directed:
            g[v].append(u)
    return g
```

| Representation | Space | Is there an edge u→v? | List neighbours of u |
|---|---|---|---|
| Adjacency list | O(V + E) | O(degree) | **O(degree)** |
| Adjacency matrix | O(V²) | **O(1)** | O(V) |

Use a matrix only for small or very dense graphs.

### Breadth-first search (BFS)

Explores in rings outward from the start, using a **queue**. Visiting order is by distance, so BFS finds the **shortest path in an unweighted graph**.

```python
from collections import deque

def bfs(graph, start):
    visited = {start}
    q = deque([start])
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nb in graph[node]:
            if nb not in visited:
                visited.add(nb)          # mark when queued, not when popped
                q.append(nb)
    return order
```

**Shortest distances from a start node:**
```python
def shortest_distances(graph, start):
    dist = {start: 0}
    q = deque([start])
    while q:
        node = q.popleft()
        for nb in graph[node]:
            if nb not in dist:
                dist[nb] = dist[node] + 1
                q.append(nb)
    return dist
```

### Depth-first search (DFS)

Goes as deep as possible, then backtracks, using recursion or a **stack**.

```python
def dfs_recursive(graph, node, visited=None):
    if visited is None:
        visited = set()
    visited.add(node)
    for nb in graph[node]:
        if nb not in visited:
            dfs_recursive(graph, nb, visited)
    return visited

def dfs_iterative(graph, start):
    visited = set()
    stack = [start]
    while stack:
        node = stack.pop()
        if node in visited:
            continue
        visited.add(node)
        for nb in graph[node]:
            if nb not in visited:
                stack.append(nb)
    return visited
```

Prefer the iterative version on big graphs to avoid `RecursionError`.

**Complexity of both BFS and DFS: O(V + E) time, O(V) space.** Each node and each edge is processed once.

**BFS or DFS?**
- Shortest path (unweighted), nearest something, level by level → **BFS**
- Exhaustive exploration, connectivity, cycles, backtracking, topological order → **DFS**

### Problems you should recognise

**Connected components** (undirected):
```python
def count_components(graph):
    visited, count = set(), 0
    for node in graph:
        if node not in visited:
            count += 1
            stack = [node]
            while stack:
                n = stack.pop()
                if n in visited:
                    continue
                visited.add(n)
                stack.extend(graph[n])
    return count
```

**Grid as a graph:** number of islands. Each cell is a node, and its neighbours are up, down, left and right.
```python
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen, count = set(), 0

    def explore(r, c):
        stack = [(r, c)]
        seen.add((r, c))
        while stack:
            r, c = stack.pop()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and grid[nr][nc] == "1" and (nr, nc) not in seen):
                    seen.add((nr, nc))
                    stack.append((nr, nc))

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in seen:
                explore(r, c)
                count += 1
    return count
```

**Cycle detection in a directed graph:** DFS with three states.
```python
def has_cycle_directed(graph):
    WHITE, GRAY, BLACK = 0, 1, 2        # unvisited, in current path, done
    state = {n: WHITE for n in graph}

    def dfs(u):
        state[u] = GRAY
        for v in graph[u]:
            if state[v] == GRAY:        # back edge to the current path
                return True
            if state[v] == WHITE and dfs(v):
                return True
        state[u] = BLACK
        return False

    return any(state[n] == WHITE and dfs(n) for n in graph)
```
(For undirected graphs, track the parent instead: seeing a visited node that isn't your parent means a cycle.)

**Topological sort** (Kahn's algorithm): order tasks so every dependency comes first. It only works on a directed acyclic graph (DAG).
```python
def topo_sort(graph):                   # every node must be a key in graph
    indegree = {u: 0 for u in graph}
    for u in graph:
        for v in graph[u]:
            indegree[v] += 1
    q = deque(u for u in graph if indegree[u] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    return order if len(order) == len(graph) else []   # [] means a cycle
```
This is the "course schedule" problem. It's also how build tools order their steps.

### Weighted graphs: Dijkstra's algorithm

Finds the shortest path from one source when all weights are **non-negative**. It's BFS with a **heap** instead of a queue, always expanding the closest unfinished node.

```python
import heapq

def dijkstra(graph, src):               # graph[u] = [(v, weight), ...]
    dist = {src: 0}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist.get(u, float("inf")):
            continue                    # stale entry, a better path was found
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return dist

g = {"A": [("B", 4), ("C", 1)], "C": [("B", 2)], "B": []}
print(dijkstra(g, "A"))    # {'A': 0, 'B': 3, 'C': 1}
```

Time is O((V + E) log V). With negative weights you need Bellman-Ford instead.

### Union-Find (disjoint set)

Answers "are these two nodes connected?" and merges groups in near O(1). Useful for connectivity and for detecting cycles while adding edges.

```python
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path compression
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                # already connected
        self.parent[ra] = rb
        return True
```

## Algorithm chooser

| Task | Use |
|---|---|
| Fewest steps in an unweighted graph or grid | BFS |
| Visit everything, count components, find paths | DFS |
| Shortest path with weights ≥ 0 | Dijkstra |
| Order tasks with dependencies | Topological sort |
| Detect a cycle | DFS (directed) or union-find (undirected) |
| Merge groups, check connectivity | Union-find |

## Common mistakes

1. Forgetting a `visited` set, which means infinite loops on cycles.
2. Marking nodes visited when *popped* from a BFS queue instead of when *queued*, which adds duplicates.
3. Using `list.pop(0)` for BFS instead of `deque`.
4. Using plain BFS on a weighted graph, which gives wrong shortest paths.
5. Running Dijkstra with negative edge weights.
6. Forgetting to add both directions for an undirected graph.
7. Deep recursive DFS hitting Python's recursion limit.

## Practice

1. Given words, build a hash map from each word's length to the words of that length.
2. Find the first repeated element in a list using a set.
3. Count pairs in a list that sum to k, using a dictionary.
4. Determine whether a graph (as an edge list) is connected.
5. Find the shortest path (as a list of nodes) between two nodes using BFS, by tracking parents.
6. Solve the "rotting oranges" or "shortest path in a maze" grid problems with BFS.
7. Clone a graph (hint: a dict mapping old nodes to new nodes).
8. Check whether you can finish all courses given prerequisites (topological sort).
9. Find the cheapest route between two cities with Dijkstra.

Try these first, and I can review your solutions. The natural next topics are **sorting and binary search**, then **dynamic programming and backtracking**, which build on recursion and hashing.