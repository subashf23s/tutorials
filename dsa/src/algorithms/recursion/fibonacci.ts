export interface CallStats {
  calls: number;
}

export function fibonacciNaive(n: number): number {
  return n < 2 ? n : fibonacciNaive(n - 1) + fibonacciNaive(n - 2);
}

export function fibCallCount(n: number): number {
  return n < 2 ? 1 : 1 + fibCallCount(n - 1) + fibCallCount(n - 2);
}

/** Deepest stack frame reached by the naive recursion. */
export function maxStackDepth(n: number): number {
  return Math.max(0, n);
}

export function fibonacciMemo(n: number, stats?: CallStats): number {
  const memo = new Array<number>(n + 1).fill(-1);

  const solve = (k: number): number => {
    if (stats) stats.calls++;
    if (k < 2) return k;
    const cached = memo[k]!;
    if (cached >= 0) return cached;
    const value = solve(k - 1) + solve(k - 2);
    memo[k] = value;
    return value;
  };

  return solve(n);
}

export function fibonacciIter(n: number): number {
  let previous = 0;
  let current = 1;
  for (let i = 0; i < n; i++) {
    const next = previous + current;
    previous = current;
    current = next;
  }
  return previous;
}

/**
 * Total work for T(n) = a * T(n / b) + work(n), with T(1) = work(1).
 * This is the recurrence behind merge sort, binary search, and most
 * divide-and-conquer analysis.
 */
export function recurrenceCost(
  a: number,
  b: number,
  n: number,
  work: (size: number) => number,
): number {
  if (n <= 1) return work(1);
  return a * recurrenceCost(a, b, Math.floor(n / b), work) + work(n);
}

export function recurrenceLevels(a: number, b: number, n: number): number {
  let levels = 0;
  while (n > 1) {
    n = Math.floor(n / b);
    levels++;
  }
  return levels + (a > 0 ? 1 : 0);
}
