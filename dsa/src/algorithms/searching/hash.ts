import type { Counter } from '../../core/counter';

/**
 * A native Map is the honest O(1) contrast in chapter 01. The taught
 * implementations still avoid built-ins; this is a measurement baseline.
 * builtin-ok: demonstration only
 */
export function hashLookup<T>(table: ReadonlyMap<T, number>, target: T, counter?: Counter): number {
  counter?.probe();
  return table.get(target) ?? -1;
}

/** Ratio f(2n) / f(n), used to classify growth from counted operations. */
export function doublingRatio(f: (n: number) => number, n: number): number {
  const a = f(n);
  const b = f(n * 2);
  return a === 0 ? Number.POSITIVE_INFINITY : b / a;
}
