import type { Comparator } from '../src/core/comparator';
import { NotImplementedError } from '../src/core/errors';
import type { SortOptions } from '../src/algorithms/sorting/shared';

/** Chapter 06 exercise: three O(n²) sorts and their cost profiles. */
export function insertionSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch06 insertionSort');
}

export function selectionSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch06 selectionSort');
}

export function bubbleSort<T>(_items: T[], _compare: Comparator<T>, _options?: SortOptions<T>): T[] {
  throw new NotImplementedError('ch06 bubbleSort');
}
