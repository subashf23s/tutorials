# DSA Lab

A 42-chapter, code-first data structures and algorithms course for developers who already write software and want the engineering version: cost models, invariants, from-scratch TypeScript, step-through visualizers, and exercises graded on operation counts rather than a stopwatch.

The first twelve chapters are live — all of Parts 1 and 2. The remaining thirty are planned and listed in [`plan.md`](./plan.md); the registry already knows about all of them, so the course map shows the full shape without pretending the pages exist.

## Run it

```bash
cd dsa
npm install
npm run dev        # http://localhost:3002
```

`npm run dev` serves the course map at `/` and each live chapter at `/chNN-slug/`.

To build and preview the static site:

```bash
npm run build
npm run preview    # http://localhost:3002
```

## What a chapter contains

Every live chapter has the same four pieces:

| Piece | Location | Purpose |
| --- | --- | --- |
| Lesson | `chNN-slug/README.md` | The single source of truth, rendered into the page with KaTeX and Shiki |
| Visualizer | `chNN-slug/demo.ts` | A bespoke stage: step the algorithm, drag the input, read the counters |
| Exercise | `exercises/chNN.ts` | Stubs that throw `NotImplementedError` until you write them |
| Tests | `tests/` | One parameterised suite, run against reference, exercise, and solution |

The page shell adds navigation, progress, and a theme toggle; the chapter supplies the lesson and the stage. There is no shared "one visualizer fits all" widget — each chapter's stage is designed around the thing that is hard to see.

## Test model

```bash
npm test                    # reference implementations — should be green
npm run test:exercises      # your exercise stubs — red until you solve them
npm run test:solutions      # completed keys — should be green
npm run test:meta           # registry, page drift, lesson structure, no-built-ins
npm run check               # build + reference tests + meta
```

To work on one chapter:

```bash
npm run test:exercises -- ch03
```

Exercise tests fail with a `NotImplementedError` naming the missing function. Once all assertions pass, compare your implementation with `solutions/chNN.ts`.

Every assertion is deterministic: counted comparisons, reads, writes, swaps, and probes. There are no wall-clock thresholds and no sleeps. Property tests use `fast-check` with fixed seeds, and the deterministic demo inputs come from the Mulberry32 generator in `src/core/rng.ts`.

## From scratch first

Taught implementations in `src/algorithms/` and `src/structures/` do not call `Array.prototype.sort`, do not use `Map` or `Set`, and do not import a heap or tree library. The point is to own the comparisons, the pointer updates, and the resize policy.

Native implementations appear only where they are the honest comparison:

- tests compare against `Array.prototype.sort` and native `Map`;
- `src/algorithms/searching/hash.ts` demonstrates native `Map` lookup as the O(1) baseline;
- demo scaffolding may use DOM APIs, which are not the subject.

`tests/meta/no-builtins.test.ts` enforces the rule and keeps the allowlist explicit with `builtin-ok` comments.

## Repository shape

```text
dsa/
├── README.md                 # this file
├── plan.md                   # 42-chapter curriculum and build status
├── index.html                # course map
├── map.ts                    # map behaviour: search, filters, progress
├── package.json
├── vite.config.ts            # multi-page discovery, port 3002, lesson plugin
├── scripts/lesson-plugin.ts  # README → HTML with markdown-it, KaTeX, Shiki
├── src/
│   ├── core/                 # counter, comparator, rng, trace, invariants
│   ├── algorithms/           # searching, sorting, encoding, recursion, …
│   ├── structures/           # dynamic array, hash map, rope, …
│   ├── systems/              # cache simulator, worker-thread demo
│   ├── site/                 # shell, UI helpers, stepper, theme, progress
│   └── course.ts             # all 42 chapters and their status
├── ch01-complexity-and-cost-models/ … ch12-balanced-trees/
├── exercises/                # one stub file per chapter
├── solutions/                # one key file per chapter
├── tests/
│   ├── suites/               # parameterised, implementation-agnostic
│   ├── reference/            # live chapter implementations
│   ├── exercises/            # student stubs
│   ├── solutions/            # answer keys
│   └── meta/                 # registry, pages, no-built-ins
├── bench/op-counts.ts        # deterministic operation-count report
└── src/systems/concurrency-demo.ts
```

## The curriculum

Chapters 1–24 are the spine. Chapters 25–42 are electives: ranges and strings, specialist topics, then systems and a storage-engine capstone.

### Part 1 · Foundations — live

| # | Chapter | You build |
| --- | --- | --- |
| 01 | Complexity & cost models | A deterministic counter, linear/binary search, doubling experiment |
| 02 | Arrays & memory layout | A growable array with amortized growth, a cache-line simulator |
| 03 | Strings & encoding | UTF-8 codec, string builder, persistent rope |
| 04 | Recursion & recurrences | Naive/memoized/iterative Fibonacci, recurrence evaluator |
| 05 | Hashing | FNV-1a, separate chaining, resize policy, adversarial keys |
| 06 | Sorting basics | Insertion, selection, bubble sort and their counted profiles |

### Part 2 · Ordering & linear structures — live

| # | Chapter | You build |
| --- | --- | --- |
| 07 | Sorting, advanced | Merge, 3-way quick, heap, counting, and radix sort with adversarial-input guards |
| 08 | Searching & selection | Lower/upper bounds, first/last/count, quickselect, median of medians |
| 09 | Linked structures | Singly/doubly/circular lists, sentinel rings, LRU cache, Josephus |
| 10 | Stacks, queues & deques | Ring buffer, two-stack queue, min-stack, monotonic-deque window maximum |
| 11 | Trees & traversals | Recursive/iterative traversals, BST insert/delete/successor, invariant checker |
| 12 | Balanced trees | AVL rotations, red-black insertion fix-ups, treap priorities, height bounds |

### Part 3 · Priority, prefixes & connectivity — planned

13 Heaps & priority queues · 14 Tries & radix trees · 15 Union-find · 16 Graph representations · 17 Topological sort · 18 Shortest paths

### Part 4 · Graphs, greedy & DP — planned

19 Minimum spanning trees · 20 SCCs & bridges · 21 Greedy & exchange · 22 Backtracking · 23 DP foundations · 24 DP advanced

### Part 5 · Ranges & strings — planned electives

25 Two pointers & sliding window · 26 Prefix sums & range queries · 27 Segment trees · 28 Fenwick trees · 29 String matching · 30 Suffix structures

### Part 6 · Randomized, geometric & flows — planned electives

31 Randomized algorithms · 32 Probabilistic structures · 33 Computational geometry · 34 Bit manipulation · 35 Network flow & matching · 36 Persistent structures

### Part 7 · Systems & capstone — planned electives

37 Cache & external memory · 38 Database indexes & storage · 39 Concurrency & atomics · 40 Parallel algorithms · 41 Streaming & sketches · 42 Capstone: mini storage engine

## Extra harnesses

```bash
npm run bench              # operation counts and doubling ratios
npm run demo:concurrency   # worker_threads + Atomics: racy vs atomic
```

The bench prints integer counts, not timings. The concurrency demo runs four workers against a `SharedArrayBuffer`, first with a plain read-modify-write (lost updates) and then with `Atomics.add` (exact). It is a demonstration, not a test, because the racy result is deliberately non-deterministic.

## Conventions

- Folder names are `chNN-slug`; the registry is the source of truth.
- Chapter numbers are stable. Renumbering a chapter breaks links and progress storage.
- Lessons are Markdown; maths uses `$…$` and `$$…$$`; code fences use standard language tags.
- Visualizers are vanilla TypeScript plus SVG/canvas; no charting or animation libraries.
- Progress is stored under `dsa-progress`; theme under `dsa-theme`.
- Reduced-motion preferences are respected by the shared stylesheet.

## Status

- Build: Vite 8, TypeScript 7, Tailwind 4.
- Tests: Vitest 5, fast-check 4.
- Live: chapters 01–12.
- Next: Chapter 13 (binary and d-ary heaps, heapify, top-k, priority queues).

The 42-chapter plan, per-chapter test focus, and build order are in [`plan.md`](./plan.md).
