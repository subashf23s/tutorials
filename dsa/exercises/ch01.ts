import type { Comparator } from '../src/core/comparator';
import type { Counter } from '../src/core/counter';
import { NotImplementedError } from '../src/core/errors';

/**
 * Chapter 01 exercise. Implement the three searches and the doubling ratio.
 * Run `npm run test:exercises -- ch01` from `dsa/`.
 */
export function linearSearch<T>(
  _items: readonly T[],
  _target: T,
  _compare: Comparator<T>,
  _counter?: Counter,
): number {
  throw new NotImplementedError('ch01 linearSearch');
}

export function binarySearch<T>(
  _items: readonly T[],
  _target: T,
  _compare: Comparator<T>,
  _counter?: Counter,
): number {
  throw new NotImplementedError('ch01 binarySearch');
}

export function doublingRatio(_f: (n: number) => number, _n: number): number {
  throw new NotImplementedError('ch01 doublingRatio');
}
