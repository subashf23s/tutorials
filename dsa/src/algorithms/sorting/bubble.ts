import type { Comparator } from '../../core/comparator';
import type { SortOptions } from './shared';

/**
 * Bubble sort with early exit. Adaptive on nearly-sorted input, but still
 * O(n²) comparisons in the worst case. Included because its failure mode is
 * easy to see, not because it should ship.
 */
export function bubbleSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  const { counter, trace } = options;
  let end = items.length;
  let swapped = true;

  while (swapped && end > 1) {
    swapped = false;
    for (let i = 0; i < end - 1; i++) {
      const a = counter ? counter.read(items, i) : items[i]!;
      const b = counter ? counter.read(items, i + 1) : items[i + 1]!;
      const order = compare(a, b);
      trace?.emit({
        type: 'compare',
        message: `Compare ${String(a)} and ${String(b)}`,
        indices: [i, i + 1],
        pointers: { i },
      });
      if (order > 0) {
        if (counter) counter.swap(items, i, i + 1);
        else {
          items[i] = b;
          items[i + 1] = a;
        }
        swapped = true;
        trace?.emit({
          type: 'swap',
          message: `Swap ${String(a)} and ${String(b)}`,
          indices: [i, i + 1],
          pointers: { i },
        });
      }
    }
    end--;
  }

  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
