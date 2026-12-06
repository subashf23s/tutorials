import type { Comparator } from '../../core/comparator';
import type { Counter } from '../../core/counter';

/** Returns the index of the first match, or -1. Counts every element read. */
export function linearSearch<T>(
  items: readonly T[],
  target: T,
  compare: Comparator<T>,
  counter?: Counter,
): number {
  for (let i = 0; i < items.length; i++) {
    const value = counter ? counter.read(items, i) : items[i]!;
    if (compare(value, target) === 0) return i;
  }
  return -1;
}
