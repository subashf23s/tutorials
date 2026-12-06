import type { Comparator } from '../../core/comparator';
import type { Counter } from '../../core/counter';

/** Classic binary search over a sorted array. Returns the index or -1. */
export function binarySearch<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  let low = 0;
  let high = items.length - 1;

  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    const value = counter ? counter.read(items, mid) : items[mid]!;
    const order = compare(value, target);
    if (order === 0) return mid;
    if (order < 0) low = mid + 1;
    else high = mid - 1;
  }

  return -1;
}
