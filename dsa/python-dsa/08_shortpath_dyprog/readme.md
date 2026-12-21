# Shortest paths and dynamic programming

The two topics are closely related. Bellman-Ford and Floyd-Warshall are really dynamic programming in disguise, so I cover shortest paths first and then DP in general.

## Part 1: Shortest paths

### Which algorithm?

| Situation | Algorithm | Time |
|---|---|---|
| Unweighted graph or grid | BFS | O(V + E) |
| Weights are only 0 or 1 | 0-1 BFS (deque) | O(V + E) |
| Non-negative weights | Dijkstra | O((V + E) log V) |
| Negative weights allowed | Bellman-Ford | O(V · E) |
| Directed acyclic graph (any weights) | Topological order + relax | O(V + E) |
| All pairs of nodes | Floyd-Warshall | O(V³) |

The core idea in all of them is **relaxation**: if going through `u` gives a shorter route to `v`, update it.

```
if dist[u] + w(u, v) < dist[v]:
    dist[v] = dist[u] + w(u, v)
```

### BFS with path reconstruction

Store each node's parent, then walk backwards from the target.

```python
from collections import deque

def shortest_path_bfs(graph, src, dst):
    parent = {src: None}
    q = deque([src])
    while q:
        u = q.popleft()
        if u == dst:
            break
        for v in graph[u]:
            if v not in parent:
                parent[v] = u
                q.append(v)
    if dst not in parent:
        return None                       # unreachable
    path = []
    while dst is not None:
        path.append(dst)
        dst = parent[dst]
    return path[::-1]
```

### Dijkstra with path reconstruction

You saw Dijkstra last time. Here it is with parents so you get the route and not just the distance.

```python
import heapq

def dijkstra_path(graph, src, dst):       # graph[u] = [(v, weight), ...]
    dist = {src: 0}
    parent = {src: None}
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                      # stale heap entry
        if u == dst:
            break
        for v, w in graph[u]:
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                parent[v] = u
                heapq.heappush(heap, (nd, v))
    if dst not in dist:
        return float("inf"), None
    path, node = [], dst
    while node is not None:
        path.append(node)
        node = parent[node]
    return dist[dst], path[::-1]
```

Dijkstra works because once the closest unfinished node is popped, no later path can beat it, and that argument breaks when a negative edge exists.

### 0-1 BFS

When edge weights are only 0 or 1, use a deque: push 0-weight neighbours to the front and 1-weight neighbours to the back. It's O(V + E), faster than Dijkstra.

```python
def zero_one_bfs(graph, src):             # graph[u] = [(v, 0 or 1), ...]
    dist = {src: 0}
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in graph[u]:
            if dist[u] + w < dist.get(v, float("inf")):
                dist[v] = dist[u] + w
                dq.appendleft(v) if w == 0 else dq.append(v)
    return dist
```

### Bellman-Ford (handles negative weights)

A shortest path has at most V - 1 edges, so relaxing **every edge** V - 1 times is enough. One more pass that still improves something proves a **negative cycle**.

```python
def bellman_ford(n, edges, src):          # edges = [(u, v, w), ...], nodes 0..n-1
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break                         # early exit
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            return None                   # negative cycle reachable from src
    return dist
```

Note that in an undirected graph a single negative edge is already a negative cycle (walk back and forth), so Bellman-Ford is for directed graphs.

### Shortest path in a DAG

Process nodes in topological order, relaxing outgoing edges. Each edge is touched once, and negative weights are fine.

```python
def dag_shortest(graph, order, src):      # order = topological order of nodes
    dist = {u: float("inf") for u in order}
    dist[src] = 0
    for u in order:
        if dist[u] == float("inf"):
            continue
        for v, w in graph[u]:
            dist[v] = min(dist[v], dist[u] + w)
    return dist
```

### Floyd-Warshall (all pairs)

DP idea: `d[i][j]` is the best distance from i to j using only nodes `0..k` as intermediate stops. For each k, try routing through it.

```python
def floyd_warshall(n, edges):
    INF = float("inf")
    d = [[INF] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)
    for k in range(n):                    # k must be the OUTER loop
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d
```

It's O(V³) time and O(V²) space, so it's only practical for a few hundred nodes. A negative cycle exists if any `d[i][i] < 0` afterwards.

## Part 2: Dynamic programming (DP)

DP solves a problem by breaking it into **overlapping subproblems**, solving each one **once**, and reusing the answers. It applies when a problem has:

1. **Optimal substructure:** the best answer is built from best answers to smaller pieces.
2. **Overlapping subproblems:** the same smaller problems come up again and again (like `fib(3)` inside both `fib(5)` and `fib(4)`).

### Two styles

**Top-down (memoization):** write the recursion, then cache results.
**Bottom-up (tabulation):** fill a table from the smallest cases upward.

Climbing stairs (1 or 2 steps at a time, how many ways to reach step n?) shows both:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def ways_memo(n):
    if n <= 1:
        return 1
    return ways_memo(n - 1) + ways_memo(n - 2)

def ways_table(n):
    dp = [1] * (n + 1)
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def ways_space_opt(n):                    # only the last two values matter
    a = b = 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b                              # O(n) time, O(1) space
```

Memoization is easier to write and only computes states it needs. Tabulation avoids recursion limits and often allows space optimisation.

### The 5-step recipe

1. **State:** what does `dp[i]` (or `dp[i][j]`) mean? Write it in words.
2. **Transition:** how does a state depend on smaller states?
3. **Base cases:** the smallest states you can answer directly.
4. **Order:** compute states so dependencies are ready first.
5. **Answer:** which state holds the final result?

Step 1 is the hard one. If your definition is clear, the rest follows.

## Part 3: 1D DP

**House robber:** maximise the sum with no two adjacent houses.
State: `dp[i]` = best total using houses up to i. Either skip house i, or take it plus `dp[i-2]`.

```python
def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1

print(rob([2, 7, 9, 3, 1]))    # 12
```

**Coin change:** fewest coins to make an amount.
State: `dp[a]` = fewest coins for amount a. Transition: `dp[a] = min(dp[a - c] + 1)` over coins `c`.

```python
def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1

print(coin_change([1, 2, 5], 11))   # 3  (5 + 5 + 1)
```

A greedy "take the biggest coin" approach fails here for some coin sets (e.g. coins `[1, 3, 4]`, amount 6: greedy gives 4+1+1 = 3 coins, but 3+3 = 2 coins). DP checks every option.

**Longest increasing subsequence (LIS):**
State: `dp[i]` = length of the longest increasing subsequence ending at i.

```python
def lis(nums):                            # O(n²)
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)

import bisect

def lis_fast(nums):                       # O(n log n)
    tails = []                            # tails[k] = smallest tail of an LIS of length k+1
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

print(lis([10, 9, 2, 5, 3, 7, 101, 18]))   # 4
```

## Part 4: 2D DP

**Minimum path sum in a grid** (move only right or down). This is a shortest path on a DAG, which is the link between the two halves of this lesson.
State: `dp[r][c]` = cheapest cost to reach cell (r, c).

```python
def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                dp[r][c] = grid[0][0]
            elif r == 0:
                dp[r][c] = dp[r][c - 1] + grid[r][c]
            elif c == 0:
                dp[r][c] = dp[r - 1][c] + grid[r][c]
            else:
                dp[r][c] = min(dp[r - 1][c], dp[r][c - 1]) + grid[r][c]
    return dp[-1][-1]

print(min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))   # 7
```

**Longest common subsequence (LCS):**
State: `dp[i][j]` = LCS length of `a[:i]` and `b[:j]`. If the last characters match, extend the diagonal. Otherwise take the better of dropping one character from either string.

```python
def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

print(lcs("abcde", "ace"))   # 3
```

**Edit distance** (minimum insert, delete or replace operations to turn one string into another):

```python
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i                      # delete all of a[:i]
    for j in range(n + 1):
        dp[0][j] = j                      # insert all of b[:j]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j],       # delete
                                   dp[i][j - 1],       # insert
                                   dp[i - 1][j - 1])   # replace
    return dp[m][n]

print(edit_distance("kitten", "sitting"))   # 3
```

**0/1 knapsack:** pick items (each at most once) to maximise value within a weight limit.
State: `dp[w]` = best value with capacity w. Loop capacity **downwards** so each item is used only once.

```python
def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for wt, val in zip(weights, values):
        for w in range(capacity, wt - 1, -1):   # backwards = each item once
            dp[w] = max(dp[w], dp[w - wt] + val)
    return dp[capacity]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))   # 9  (items of weight 3 and 4)
```

Looping *upwards* instead allows unlimited reuse of each item (the "unbounded knapsack", like coin change).

## Complexity pattern

DP time is usually **(number of states) × (work per state)**.

| Problem | States | Time | Space (optimised) |
|---|---|---|---|
| Climbing stairs | n | O(n) | O(1) |
| Coin change | amount | O(amount × coins) | O(amount) |
| LIS | n | O(n²), or O(n log n) | O(n) |
| Grid path | rows × cols | O(rows × cols) | O(cols) |
| LCS / edit distance | m × n | O(m × n) | O(min(m, n)) |
| 0/1 knapsack | capacity | O(items × capacity) | O(capacity) |

When `dp[i]` only depends on the previous row or two, keep just those rows.

## Shortest paths as DP

| Algorithm | The DP view |
|---|---|
| Bellman-Ford | `dp[k][v]` = shortest path to v using at most k edges |
| Floyd-Warshall | `dp[k][i][j]` = shortest path using intermediate nodes `0..k` |
| DAG shortest path | `dp[v] = min(dp[u] + w)` over incoming edges, in topological order |
| Grid min path sum | the same DAG idea on a grid |

Dijkstra is the greedy cousin: it can commit to an answer early because weights are non-negative.

## Common mistakes

1. **Vague state definition.** Write `dp[i] = ...` in words before any code.
2. Wrong base cases (especially `dp[0]` and empty-string rows).
3. Looping in the wrong order (knapsack direction, Floyd-Warshall's `k` loop not outermost).
4. Using `[[0] * n] * m` for a 2D table, which makes every row the same list.
5. Using greedy when DP is needed (coin change with unusual coins).
6. Forgetting memoization and ending up with exponential recursion.
7. Using Dijkstra with negative weights, or running Bellman-Ford on an undirected graph with negative edges.
8. Using `float("inf")` as a value and then adding to it without checking.

## Practice

**Shortest paths**
1. Find the cheapest flight from A to B with at most k stops (a Bellman-Ford variant).
2. Find the path of minimum effort across a height grid (Dijkstra on a grid).
3. Compute the shortest path in a maze with BFS, returning the actual path.
4. Detect an arbitrage opportunity in currency exchange rates using Bellman-Ford (take the log of the rates).
5. Find the city that can reach the fewest other cities within a distance threshold using Floyd-Warshall.

**Dynamic programming**
1. Count the ways to make change for an amount (all combinations, not the minimum).
2. Longest palindromic substring.
3. Word break: can a string be split into dictionary words?
4. Partition equal subset sum (knapsack in disguise).
5. Maximum product subarray.
6. Unique paths in a grid with obstacles.
7. Rebuild the actual LCS string, not just its length, by walking back through the table.
8. Take any recursive solution you've written and add memoization with `@lru_cache`.

Try them first, and I can review your solutions. The natural next topics are **backtracking and greedy algorithms**, then **tries, segment trees and other advanced structures**.