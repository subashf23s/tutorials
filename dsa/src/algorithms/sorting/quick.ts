import type { Comparator } from '../../core/comparator';
import { readAt, swapAt, writeAt, type SortOptions } from './shared';

/**
 * Quicksort with a 3-way partition and a small-range insertion cutoff.
 *
 * The 3-way partition keeps equal keys out of both recursive calls, which is
 * what makes duplicate-heavy input linear rather than quadratic. The cutoff is
 * the same engineering trick introsort uses: below about a dozen elements the
 * constant factor of insertion sort wins.
 */
const INSERTION_CUTOFF = 12;

function medianOfThree<T>(
  items: readonly T[],
  a: number,
  b: number,
  c: number,
  compare: Comparator<T>,
  counter?: SortOptions<T>['counter'],
): T {
  const first = readAt(items, a, counter);
  const middle = readAt(items, b, counter);
  const last = readAt(items, c, counter);
  // Three comparisons at most, and every one is a real order decision.
  if (compare(first, middle) < 0) {
    if (compare(middle, last) < 0) return middle;
    return compare(first, last) < 0 ? last : first;
  }
  if (compare(first, last) < 0) return first;
  return compare(middle, last) < 0 ? last : middle;
}

function insertionRange<T>(
  items: T[],
  low: number,
  high: number,
  compare: Comparator<T>,
  counter?: SortOptions<T>['counter'],
): void {
  for (let i = low + 1; i < high; i++) {
    const key = readAt(items, i, counter);
    let j = i - 1;
    while (j >= low) {
      const value = readAt(items, j, counter);
      if (compare(value, key) <= 0) break;
      writeAt(items, j + 1, value, counter);
      j--;
    }
    writeAt(items, j + 1, key, counter);
  }
}

export function quickSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  const { counter, trace } = options;

  const sort = (low: number, high: number): void => {
    while (high - low > INSERTION_CUTOFF) {
      const mid = low + ((high - low) >> 1);
      const pivot = medianOfThree(items, low, mid, high - 1, compare, counter);

      trace?.emit({
        type: 'pivot',
        message: `Pivot ${String(pivot)} for [${low}, ${high})`,
        indices: [low, mid, high - 1],
        meta: { low, high, pivot },
      });

      let less = low;
      let scan = low;
      let greater = high;

      while (scan < greater) {
        const value = readAt(items, scan, counter);
        const order = compare(value, pivot);
        if (order < 0) {
          swapAt(items, less, scan, counter);
          trace?.emit({
            type: 'swap',
            message: `Move ${String(value)} below the pivot`,
            indices: [less, scan],
            pointers: { less, scan },
          });
          less++;
          scan++;
        } else if (order > 0) {
          greater--;
          swapAt(items, scan, greater, counter);
          trace?.emit({
            type: 'swap',
            message: `Move ${String(value)} above the pivot`,
            indices: [scan, greater],
            pointers: { scan, greater },
          });
        } else {
          scan++;
        }
      }

      trace?.emit({
        type: 'partition',
        message: `Equals block [${less}, ${greater})`,
        indices: [less, Math.max(less, greater - 1)],
        meta: { low, less, greater, high },
      });

      // Recurse into the smaller side, loop on the larger one. Stack depth is
      // O(log n) even when the partitions are badly unbalanced.
      if (less - low < high - greater) {
        sort(low, less);
        low = greater;
      } else {
        sort(greater, high);
        high = less;
      }
    }

    insertionRange(items, low, high, compare, counter);
  };

  sort(0, items.length);
  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
