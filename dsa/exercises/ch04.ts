import { NotImplementedError } from '../src/core/errors';

export interface CallStats {
  calls: number;
}

/** Chapter 04 exercise: recursion, stack depth, and recurrence costs. */
export function fibonacciNaive(_n: number): number {
  throw new NotImplementedError('ch04 fibonacciNaive');
}

export function fibCallCount(_n: number): number {
  throw new NotImplementedError('ch04 fibCallCount');
}

export function maxStackDepth(_n: number): number {
  throw new NotImplementedError('ch04 maxStackDepth');
}

export function fibonacciMemo(_n: number, _stats?: CallStats): number {
  throw new NotImplementedError('ch04 fibonacciMemo');
}

export function fibonacciIter(_n: number): number {
  throw new NotImplementedError('ch04 fibonacciIter');
}

export function recurrenceCost(
  _a: number,
  _b: number,
  _n: number,
  _work: (size: number) => number,
): number {
  throw new NotImplementedError('ch04 recurrenceCost');
}

export function recurrenceLevels(_a: number, _b: number, _n: number): number {
  throw new NotImplementedError('ch04 recurrenceLevels');
}
