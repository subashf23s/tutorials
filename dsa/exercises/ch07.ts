import type { Comparator } from '../src/core/comparator';
import { NotImplementedError } from '../src/core/errors';
import type { SortOptions } from '../src/algorithms/sorting/shared';

/** Chapter 07 exercise: the O(n log n) sorts and the two value-based sorts. */
export function mergeSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch07 mergeSort');
}

export function quickSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch07 quickSort');
}

export function heapSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch07 heapSort');
}

export function countingSort<T>(_items: T[], _key: (item: T) => number, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch07 countingSort');
}

export function radixSort<T>(
  _items: T[],
  _key: (item: T) => number,
  _options?: SortOptions<T> & { base?: number },
): T[] {
  throw new NotImplementedError('ch07 radixSort');
}
