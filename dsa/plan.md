# DSA Lab — plan

This is the working plan for the 42-chapter course. It records the course shape, the testing contract, what each chapter must ship, and what is still queued. The registry in `src/course.ts` is the machine-readable version; this document is the human one.

## Shape

- **Spine, chapters 1–24.** The material a strong developer should know cold: cost models, arrays, strings, recursion, hashing, sorting, linear structures, trees, heaps, graphs, greedy, DP.
- **Electives, chapters 25–42.** Six ranges-and-strings chapters, six specialist chapters, six systems chapters ending in a capstone.
- **Seven parts, six chapters each.** The map groups by part; the spine/elective and family filters cut across it.
- **No formal proofs.** Complexity arguments, invariants, and exchange arguments are explained operationally. The standard is "could an engineer use this to make a decision and defend it in review?"
- **One lesson, one stage.** Each chapter ships a README that is the lesson and a bespoke visualizer, not a generic array-with-bars template.

## Testing contract

| Command | Scope | Expected |
| --- | --- | --- |
| `npm test` | `tests/reference` | green |
| `npm run test:exercises` | `tests/exercises` | red with `NotImplementedError` until solved |
| `npm run test:solutions` | `tests/solutions` | green |
| `npm run test:meta` | `tests/meta` | green |
| `npm run check` | build + reference + meta | green |

Rules:

1. **Deterministic only.** Assertions use counted operations (`comparisons`, `swaps`, `reads`, `writes`, `probes`), invariants, and exact outputs. No wall-clock thresholds, sleeps, or timing-based flakiness.
2. **Parameterised suites.** Each `tests/suites/chNN.ts` exports `runChNN(name, impl)`. Reference, exercise, and solution test files call the same suite, so the grading criteria cannot drift between them.
3. **Property tests where useful.** `fast-check` with fixed seeds for sort permutations, map agreement with native `Map`, rope round trips, and codec round trips. Property failures print the counterexample.
4. **Scaling bands, not exact asymptotics.** Where the exact count depends on implementation details, assert a band that separates growth classes (e.g. doubling ratio between 1.7 and 2.3 for linear).
5. **From scratch first.** `src/algorithms` and `src/structures` avoid `Array.prototype.sort`, `Map`, `Set`, and heap libraries. Native versions are allowed in tests and demos and must be marked `builtin-ok` if they live under the taught roots.
6. **Meta guards.** Registry integrity, page/lesson drift, lesson section structure, and the no-built-ins rule are tested, not left to review.

## Status

| Part | Chapters | Status |
| --- | --- | --- |
| 1 | 01–06 | **Live**: lessons, demos, exercises, solutions, tests |
| 2 | 07–12 | Planned |
| 3 | 13–18 | Planned |
| 4 | 19–24 | Planned |
| 5 | 25–30 | Planned |
| 6 | 31–36 | Planned |
| 7 | 37–42 | Planned |

Part 1 is the template. When a new chapter lands it must add: registry status flip, `chNN-slug/{README.md,index.html,demo.ts}`, `src` modules, `exercises/chNN.ts`, `solutions/chNN.ts`, `tests/suites/chNN.ts`, three thin test files, a meta pass, and a plan/status update.

## Part 1 · Foundations (live)

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 01 | Complexity & cost models | `Counter`, linear/binary search, doubling ratio | exact comparison counts, growth classification, native `indexOf` agreement |
| 02 | Arrays & memory layout | `DynamicArray`, LRU cache-line simulator | capacity/copy invariants, amortized band, row vs column hit counts |
| 03 | Strings & encoding | strict UTF-8 codec, `StringBuilder`, rope | `TextEncoder` agreement, malformed rejection, split at every boundary |
| 04 | Recursion & recurrences | naive/memo/iter Fib, recurrence evaluator | exact call counts, memo band, recurrence values, stack depth |
| 05 | Hashing | FNV-1a, chaining map, linear-probe contrast | native `Map` agreement, all-collide correctness, load-factor bound |
| 06 | Sorting basics | insertion, selection, bubble | native sort agreement, stability, exact counts on sorted/reversed |

Deliberate omissions in Part 1, picked up later: merge/quick/heap sort (07), lower/upper bound and selection (08), linked lists (09), ring buffers (10), trees (11–12).

## Part 2 · Ordering & linear structures

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 07 | Sorting, advanced | merge, quick (3-way), heapsort, counting, radix | permutation correctness, stability of merge/counting, duplicate-heavy inputs, introsort threshold |
| 08 | Searching & selection | lower/upper bound, first/last, quickselect, median of medians | boundary indices, duplicate runs, linear-time selection band |
| 09 | Linked structures | singly/doubly/circular lists, sentinels, LRU cache | pointer invariants, splice/delete at ends, LRU eviction order |
| 10 | Stacks, queues & deques | ring buffer, two-stack queue, min-stack, monotonic deque | wrap-around indices, amortized resize, window maxima |
| 11 | Trees & traversals | binary tree, recursive/iterative traversals, BST | BST invariant, deletion cases, traversal order, parent pointers |
| 12 | Balanced trees | AVL, red-black, treap | height bound, rotation invariants, order statistics, adversarial insert order |

Systems hook: 09 and 10 contrast pointer-chasing with contiguous ring buffers; 12 measures rotation constants.

## Part 3 · Priority, prefixes & connectivity

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 13 | Heaps & priority queues | binary/d-ary heap, heapify, top-k | heap property, build-heap band, stable top-k tie-break policy |
| 14 | Tries & radix trees | trie, compressed radix trie, wildcard search | prefix counts, deletion cleanup, memory accounting |
| 15 | Union-find | path compression, union by rank/size | component invariants, near-constant scaling band |
| 16 | Graph representations | adjacency list/matrix, CSR, BFS/DFS, bipartite, cycles | traversal order, disconnected graphs, self-loops, parallel edges |
| 17 | Topological sort | Kahn, DFS finish order, stable ordering | DAG validity, cycle report, deterministic tie-breaking |
| 18 | Shortest paths | Dijkstra, A*, Bellman-Ford, Floyd-Warshall | non-negative/negative weights, unreachable nodes, path reconstruction |

## Part 4 · Graphs, greedy & DP

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 19 | Minimum spanning trees | Prim, Kruskal, DSU integration | cut/cycle properties, disconnected graphs, equal weights |
| 20 | SCCs & bridges | Tarjan, Kosaraju, low-link, articulation points | condensation DAG, bridge-only graphs, parallel edges |
| 21 | Greedy & exchange | interval scheduling, Huffman, exchange arguments | optimality witnesses, tie-breaking, counterexample finder |
| 22 | Backtracking | N-queens, Sudoku, pruning, constraint propagation | solution counts, unsolvable instances, node-count bands |
| 23 | DP foundations | knapsack, LIS, edit distance, memo vs table | state invariants, reconstruction, memory-reduced variants |
| 24 | DP advanced | interval, tree, bitmask, digit DP | state transitions, ordering, overflow-safe counts |

## Part 5 · Ranges & strings (electives)

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 25 | Two pointers & sliding window | fixed/variable windows, monotonic deque | window invariant, negative values, exact window counts |
| 26 | Prefix sums & range queries | prefix/difference arrays, sparse table, sqrt decomposition, Mo | query/update bands, inclusive/exclusive boundaries |
| 27 | Segment trees | recursive + iterative, lazy propagation | range-assign/add invariants, query composition, non-commutative ops |
| 28 | Fenwick trees | BIT, range update/query, 2D, order statistics | prefix consistency, index-zero handling, update bands |
| 29 | String matching | KMP, Z, Rabin-Karp, Aho-Corasick | overlap counts, adversarial patterns, rolling-hash collisions |
| 30 | Suffix structures | suffix array, LCP, suffix automaton | sorted suffix order, substring queries, repeated substrings |

## Part 6 · Randomized, geometric & flows (electives)

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 31 | Randomized algorithms | randomized quicksort/select, reservoir sampling, treap | distribution sanity with fixed seeds, worst-case guards, sample invariants |
| 32 | Probabilistic structures | Bloom filter, count-min sketch, HyperLogLog | no false negatives, error bands over seeded trials, memory bounds |
| 33 | Computational geometry | orientation, convex hull, segment intersection, closest pair | collinear/duplicate points, hull invariants, sweep-line events |
| 34 | Bit manipulation | popcount, subset enumeration, XOR basis, bitsets | 32-bit edge cases, subset completeness, rank/select |
| 35 | Network flow & matching | Ford-Fulkerson, Dinic, max-flow min-cut, bipartite matching | flow conservation, cut certificates, matching maximality |
| 36 | Persistent structures | path-copying stack/segment tree, versioned queries | version isolation, node-count bands, query across versions |

## Part 7 · Systems & capstone (electives)

| # | Chapter | Core implementation | Test focus |
| --- | --- | --- | --- |
| 37 | Cache & external memory | cache-line model, external merge sort, B-tree fanout math | I/O counts, run merging, fanout bounds |
| 38 | Database indexes & storage | B+tree index, LSM concepts, Bloom filter, buffer pool | page splits/merges, range order, read/write amplification |
| 39 | Concurrency & atomics | locks, CAS, ABA, lock-free stack/queue, worker_threads | linearizability scenarios, no lost updates, bounded retries |
| 40 | Parallel algorithms | parallel merge sort, prefix scan, work stealing | speedup model, determinism under merge, contention accounting |
| 41 | Streaming & sketches | Misra-Gries, reservoir sampling, approximate quantiles | heavy-hitter guarantees, bounded memory, mergeability |
| 42 | Capstone: mini storage engine | B+tree + buffer cache + Bloom filter + WAL + scan API | persistence round trip, crash-recovery model, point/range/scan correctness |

### Capstone specification (42)

A single-process storage engine with:

- **Pages** of fixed size, addressed by page id; a buffer pool with an LRU/clock eviction policy and dirty-page tracking.
- **B+tree index** with split/merge, point lookup, range scan, and ordered iteration.
- **Bloom filter** per SSTable/page group to skip absent point lookups, with a measured false-positive rate.
- **Write-ahead log** or append-only data file; `put`, `get`, `delete`, `range`, `scan`, `flush`, `close`.
- **Persistence**: reopen the directory and read back exactly what was written.
- **Benchmarks**: operation counts for point vs range reads, pages touched, and Bloom skips. No wall-clock assertions.
- **Failure model**: explicit, tested truncation/corruption handling for the log, not full crash-consistency simulation.

The chapter exercise is the engine skeleton; the solution key is the complete implementation; the demo visualises page splits and a range scan.

## Build order after Part 1

1. Part 2 (07–12) — completes the linear/tree backbone and unlocks the systems chapters.
2. Part 3 (13–18) — heaps, tries, DSU, graphs; needed by Parts 4 and 6.
3. Part 4 (19–24) — graph algorithms, greedy, DP.
4. Part 5 (25–30) — range/string electives; can run in parallel with Part 4.
5. Part 6 (31–36) — randomized/geometric/flow/persistent; depends on 15, 18, 27.
6. Part 7 (37–42) — systems and capstone; depends on 02, 12, 13, 32, 38.

## Conventions and constraints

- Storybook of pages: one Vite multi-page build; no router.
- Lessons: README Markdown rendered through `markdown-it` + `markdown-it-texmath` + KaTeX + Shiki.
- Visualizers: vanilla TypeScript, SVG/canvas, shared shell/stepper/UI helpers.
- Accessibility: keyboard-operable controls, labelled inputs, reduced-motion support.
- Ports: dev/preview `3002`, `strictPort`.
- Progress/theme: `localStorage` keys `dsa-progress`, `dsa-theme`.
- Concurrency: Node `worker_threads` + `Atomics` for executable demos; browser traces for visual explanation.
- No cross-folder imports; `dsa/` stays self-contained.

## Definition of done for a chapter

- [ ] Registry entry flips to `live`; neighbours and map link work.
- [ ] Lesson has Why / model / how it works / invariants / complexity / exercises / further reading.
- [ ] Demo is bespoke, keyboard-operable, and deterministic on load.
- [ ] `src` implementation is from scratch and counted where the cost model needs it.
- [ ] Exercise stubs throw `NotImplementedError`; solution key is complete.
- [ ] Parameterised suite covers correctness, invariants, and a scaling band.
- [ ] Reference, exercise, and solution test files all wired.
- [ ] Meta tests pass; page builds; 320/768/1440 layouts checked.
- [ ] `README.md` and this plan updated.
