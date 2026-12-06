import type { Comparator } from '../src/core/comparator';
import type { Counter } from '../src/core/counter';
import { NotImplementedError } from '../src/core/errors';
import type { SelectOptions } from '../src/algorithms/searching/select';

/** Chapter 08 exercise: binary bounds and linear-time selection. */
export function lowerBound<T>(_items: readonly T[], _target: T, _compare: Comparator<T>, _counter?: Counter): number {
  throw new NotImplementedError('ch08 lowerBound');
}

export function upperBound<T>(_items: readonly T[], _target: T, _compare: Comparator<T>, _counter?: Counter): number {
  throw new NotImplementedError('ch08 upperBound');
}

export function firstOccurrence<T>(_items: readonly T[], _target: T, _compare: Comparator<T>, _counter?: Counter): number {
  throw new NotImplementedError('ch08 firstOccurrence');
}

export function lastOccurrence<T>(_items: readonly T[], _target: T, _compare: Comparator<T>, _counter?: Counter): number {
  throw new NotImplementedError('ch08 lastOccurrence');
}

export function countOccurrences<T>(_items: readonly T[], _target: T, _compare: Comparator<T>, _counter?: Counter): number {
  throw new NotImplementedError('ch08 countOccurrences');
}

export function quickSelect<T>(_items: T[], _k: number, _compare: Comparator<T>, _options?: SelectOptions): T {
  throw new NotImplementedError('ch08 quickSelect');
}

export function medianOfMedians<T>(_items: T[], _k: number, _compare: Comparator<T>, _options?: SelectOptions): T {
  throw new NotImplementedError('ch08 medianOfMedians');
}
