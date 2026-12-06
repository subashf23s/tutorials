import type { Comparator } from '../../core/comparator';
import type { SortOptions } from './shared';

/**
 * Selection sort. Exactly n(n-1)/2 comparisons regardless of input, and at
 * most n-1 swaps. Not stable in the swap-based form, which is the point.
 */
export function selectionSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  const { counter, trace } = options;

  for (let i = 0; i < items.length - 1; i++) {
    let min = i;

    for (let j = i + 1; j < items.length; j++) {
      const a = counter ? counter.read(items, j) : items[j]!;
      const b = counter ? counter.read(items, min) : items[min]!;
      const order = compare(a, b);
      trace?.emit({
        type: 'compare',
        message: `Compare ${String(a)} with current min ${String(b)}`,
        indices: [j, min],
        pointers: { i, j, min },
      });
      if (order < 0) {
        min = j;
        trace?.emit({
          type: 'min',
          message: `New minimum ${String(a)}`,
          indices: [j],
          pointers: { i, j, min },
        });
      }
    }

    if (min !== i) {
      if (counter) counter.swap(items, i, min);
      else {
        const value = items[i]!;
        items[i] = items[min]!;
        items[min] = value;
      }
      trace?.emit({
        type: 'swap',
        message: `Swap ${String(items[min])} into position ${i}`,
        indices: [i, min],
        pointers: { i, min },
      });
    }
  }

  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
