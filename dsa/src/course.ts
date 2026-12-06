export type Track = 'spine' | 'elective';
export type Family = 'spine' | 'ranges' | 'specialist' | 'systems';
export type Status = 'live' | 'planned';

export interface Chapter {
  /** Folder name and stable id, e.g. ch01-complexity-and-cost-models */
  id: string;
  /** Two-digit chapter number, e.g. 01 */
  number: string;
  /** Human title, e.g. Complexity & cost models */
  title: string;
  part: number;
  partTitle: string;
  track: Track;
  family: Family;
  status: Status;
  summary: string;
}

interface RawChapter {
  number: string;
  slug: string;
  title: string;
  part: number;
  track: Track;
  family: Family;
  status: Status;
  summary: string;
}

export const partTitles: Record<number, string> = {
  1: 'Foundations',
  2: 'Ordering & linear structures',
  3: 'Priority, prefixes & connectivity',
  4: 'Graphs, greedy & DP',
  5: 'Ranges & strings',
  6: 'Randomized, geometric & flows',
  7: 'Systems & capstone',
};

const raw: RawChapter[] = [
  { number: '01', slug: 'complexity-and-cost-models', title: 'Complexity & cost models', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'What to count, why asymptotic claims lie, and how to measure the model you actually chose.' },
  { number: '02', slug: 'arrays-and-memory-layout', title: 'Arrays & memory layout', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'Contiguous memory, cache lines, dynamic-array growth, and amortized cost you can count.' },
  { number: '03', slug: 'strings-and-encoding', title: 'Strings & encoding', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'UTF-8 and UTF-16, immutability, builder costs, and ropes that avoid O(n²) concatenation.' },
  { number: '04', slug: 'recursion-and-recurrences', title: 'Recursion & recurrences', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'Recursion trees, stack depth, memoization, and the recurrence behind divide and conquer.' },
  { number: '05', slug: 'hashing', title: 'Hashing', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'Hash functions, collisions, chaining, open addressing, load factor, and adversarial keys.' },
  { number: '06', slug: 'sorting-basics', title: 'Sorting basics', part: 1, track: 'spine', family: 'spine', status: 'live', summary: 'Insertion, selection, and bubble sort as cost-model lessons in comparisons, swaps, and stability.' },

  { number: '07', slug: 'sorting-advanced', title: 'Sorting, advanced', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'Merge, quick, heap, counting, radix, and the engineering behind introsort and timsort.' },
  { number: '08', slug: 'searching-and-selection', title: 'Searching & selection', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'Lower and upper bounds, first and last occurrence, quickselect, and median of medians.' },
  { number: '09', slug: 'linked-structures', title: 'Linked structures', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'Singly, doubly, and circular lists; sentinels; intrusive nodes; and LRU caches.' },
  { number: '10', slug: 'stacks-queues-deques', title: 'Stacks, queues & deques', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'Ring buffers, min-stacks, monotonic stacks and deques, and the cost of each representation.' },
  { number: '11', slug: 'trees-and-traversals', title: 'Trees & traversals', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'Binary trees, iterative traversals, BST invariants, deletion, and rotations.' },
  { number: '12', slug: 'balanced-trees', title: 'Balanced trees', part: 2, track: 'spine', family: 'spine', status: 'planned', summary: 'AVL, red-black, and treap trade-offs; height bounds; when balancing is worth the constant.' },

  { number: '13', slug: 'heaps-and-priority-queues', title: 'Heaps & priority queues', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Binary and d-ary heaps, heapify, top-k, and why Fibonacci heaps rarely ship.' },
  { number: '14', slug: 'tries-and-radix-trees', title: 'Tries & radix trees', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Prefix trees, compressed radix trees, wildcard search, and routing tables.' },
  { number: '15', slug: 'union-find', title: 'Union-find', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Path compression, union by rank, dynamic connectivity, and the inverse-Ackermann bound.' },
  { number: '16', slug: 'graph-representations', title: 'Graph representations', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Adjacency lists, matrices, CSR, BFS, DFS, bipartiteness, and cycle detection.' },
  { number: '17', slug: 'topological-sort', title: 'Topological sort', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Kahn versus DFS, dependency resolution, stable orderings, and cycle reports.' },
  { number: '18', slug: 'shortest-paths', title: 'Shortest paths', part: 3, track: 'spine', family: 'spine', status: 'planned', summary: 'Dijkstra, A*, Bellman-Ford, Floyd-Warshall, negative weights, and unreachable nodes.' },

  { number: '19', slug: 'minimum-spanning-trees', title: 'Minimum spanning trees', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Prim, Kruskal, cut and cycle properties, and when the MST is the wrong tool.' },
  { number: '20', slug: 'strongly-connected-components', title: 'SCCs & bridges', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Tarjan, Kosaraju, low-link values, bridges, articulation points, and condensation DAGs.' },
  { number: '21', slug: 'greedy-and-exchange', title: 'Greedy & exchange', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Exchange arguments, interval scheduling, Huffman coding, and finding greedy counterexamples.' },
  { number: '22', slug: 'backtracking', title: 'Backtracking', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Search trees, pruning, constraint propagation, N-queens, and Sudoku.' },
  { number: '23', slug: 'dynamic-programming-foundations', title: 'DP foundations', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Memoization, tabulation, state design, knapsack, LIS, and edit distance.' },
  { number: '24', slug: 'dynamic-programming-advanced', title: 'DP advanced', part: 4, track: 'spine', family: 'spine', status: 'planned', summary: 'Interval DP, tree DP, bitmask DP, digit DP, and when an optimization is worth it.' },

  { number: '25', slug: 'two-pointers-and-sliding-window', title: 'Two pointers & sliding window', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'Window invariants, monotonic deques, prefix sums, and the difference between O(n) and O(n²).' },
  { number: '26', slug: 'prefix-sums-and-range-queries', title: 'Prefix sums & range queries', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'Prefix and difference arrays, sparse tables, sqrt decomposition, and Mo\'s algorithm.' },
  { number: '27', slug: 'segment-trees', title: 'Segment trees', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'Build, update, query, lazy propagation, and the iterative variant that ships in contests.' },
  { number: '28', slug: 'fenwick-trees', title: 'Fenwick trees', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'Binary indexed trees, range updates, 2D trees, and order statistics.' },
  { number: '29', slug: 'string-matching', title: 'String matching', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'KMP, Z, Rabin-Karp, Aho-Corasick, and adversarial patterns that break naive search.' },
  { number: '30', slug: 'suffix-structures', title: 'Suffix structures', part: 5, track: 'elective', family: 'ranges', status: 'planned', summary: 'Suffix arrays, LCP, suffix automata, and substring queries without a suffix tree.' },

  { number: '31', slug: 'randomized-algorithms', title: 'Randomized algorithms', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Randomized quicksort and selection, reservoir sampling, treaps, and expected-case analysis.' },
  { number: '32', slug: 'probabilistic-structures', title: 'Probabilistic structures', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Bloom filters, count-min sketches, HyperLogLog, and the error bounds that make them useful.' },
  { number: '33', slug: 'computational-geometry', title: 'Computational geometry', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Orientation, convex hulls, segment intersection, closest pair, and sweep-line invariants.' },
  { number: '34', slug: 'bit-manipulation', title: 'Bit manipulation', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Popcount, subset enumeration, XOR bases, and bitsets as a practical speedup.' },
  { number: '35', slug: 'network-flow-and-matching', title: 'Network flow & matching', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Ford-Fulkerson, Dinic, max-flow min-cut, and bipartite matching.' },
  { number: '36', slug: 'persistent-structures', title: 'Persistent structures', part: 6, track: 'elective', family: 'specialist', status: 'planned', summary: 'Path copying, persistent stacks and segment trees, and versioned queries.' },

  { number: '37', slug: 'cache-and-external-memory', title: 'Cache & external memory', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'Cache lines, B-tree fanout, external merge sort, and the I/O model that explains databases.' },
  { number: '38', slug: 'database-indexes-and-storage', title: 'Database indexes & storage', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'B+tree indexes, LSM trees, Bloom filters, buffer pools, and read/write amplification.' },
  { number: '39', slug: 'concurrency-and-atomics', title: 'Concurrency & atomics', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'Locks, atomics, CAS, ABA, lock-free stacks and queues, and Node worker_threads.' },
  { number: '40', slug: 'parallel-algorithms', title: 'Parallel algorithms', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'Parallel merge sort, prefix scan, work stealing, contention, and Amdahl\'s law.' },
  { number: '41', slug: 'streaming-and-sketches', title: 'Streaming & sketches', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'Misra-Gries heavy hitters, reservoir sampling, approximate quantiles, and bounded memory.' },
  { number: '42', slug: 'capstone-mini-storage-engine', title: 'Capstone: mini storage engine', part: 7, track: 'elective', family: 'systems', status: 'planned', summary: 'A B+tree index, buffer cache, Bloom filter, log, and point/range/scan API with benchmarks.' },
];

export const chapters: Chapter[] = raw.map((chapter) => ({
  ...chapter,
  id: `ch${chapter.number}-${chapter.slug}`,
  partTitle: partTitles[chapter.part] ?? 'Part',
}));

export const liveChapters: Chapter[] = chapters.filter((chapter) => chapter.status === 'live');

export function chapterById(id: string): Chapter | undefined {
  return chapters.find((chapter) => chapter.id === id);
}

export function chapterByNumber(number: string): Chapter | undefined {
  return chapters.find((chapter) => chapter.number === number);
}

export function neighbours(id: string): { previous?: Chapter; next?: Chapter } {
  const live = liveChapters;
  const index = live.findIndex((chapter) => chapter.id === id);
  if (index === -1) return {};
  return { previous: live[index - 1], next: live[index + 1] };
}

export const totalChapters = chapters.length;
export const totalParts = Object.keys(partTitles).length;
