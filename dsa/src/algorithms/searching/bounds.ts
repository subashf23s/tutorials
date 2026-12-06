import type { Comparator } from '../../core/comparator';
import type { Counter } from '../../core/counter';

/**
 * First index whose value is >= target, in `[0, n]`. This is the version that
 * is actually useful: it works for absent targets and gives the insertion
 * point for free. `binarySearch` answers a narrower question.
 */
export function lowerBound<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  let low = 0;
  let high = items.length;

  while (low < high) {
    const mid = low + ((high - low) >> 1);
    const value = counter ? counter.read(items, mid) : items[mid]!;
    if (compare(value, target) < 0) low = mid + 1;
    else high = mid;
  }

  return low;
}

/** First index whose value is > target, in `[0, n]`. */
export function upperBound<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  let low = 0;
  let high = items.length;

  while (low < high) {
    const mid = low + ((high - low) >> 1);
    const value = counter ? counter.read(items, mid) : items[mid]!;
    if (compare(value, target) <= 0) low = mid + 1;
    else high = mid;
  }

  return low;
}

/** Index of the first equal element, or -1. */
export function firstOccurrence<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  const index = lowerBound(items, target, compare, counter);
  if (index === items.length) return -1;
  const value = counter ? counter.read(items, index) : items[index]!;
  return compare(value, target) === 0 ? index : -1;
}

/** Index of the last equal element, or -1. */
export function lastOccurrence<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  const end = upperBound(items, target, compare, counter);
  if (end === 0) return -1;
  const index = end - 1;
  const value = counter ? counter.read(items, index) : items[index]!;
  return compare(value, target) === 0 ? index : -1;
}

/** How many elements equal target. Works with zero extra comparisons. */
export function countOccurrences<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  const first = lowerBound(items, target, compare, counter);
  if (first === items.length) return 0;
  const value = counter ? counter.read(items, first) : items[first]!;
  if (compare(value, target) !== 0) return 0;
  return upperBound(items, target, compare, counter) - first;
}
