import type { Comparator } from '../../core/comparator';
import type { SortOptions } from './shared';

/**
 * Insertion sort. Adaptive: O(n) comparisons on already-sorted input, O(n²)
 * on reversed input. Stable, in place, and the right answer for tiny arrays.
 */
export function insertionSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  const { counter, trace } = options;

  for (let i = 1; i < items.length; i++) {
    const key = counter ? counter.read(items, i) : items[i]!;
    let j = i - 1;

    trace?.emit({
      type: 'pick',
      message: `Insert ${String(key)}`,
      indices: [i],
      pointers: { i, j },
    });

    while (j >= 0) {
      const value = counter ? counter.read(items, j) : items[j]!;
      const order = compare(value, key);
      trace?.emit({
        type: 'compare',
        message: `Compare ${String(value)} with key ${String(key)}`,
        indices: [j, i],
        pointers: { i, j },
      });
      if (order <= 0) break;
      if (counter) counter.write(items, j + 1, value);
      else items[j + 1] = value;
      trace?.emit({
        type: 'shift',
        message: `Shift ${String(value)} right`,
        indices: [j, j + 1],
        pointers: { i, j },
      });
      j--;
    }

    if (counter) counter.write(items, j + 1, key);
    else items[j + 1] = key;
    trace?.emit({
      type: 'place',
      message: `Place ${String(key)} at ${j + 1}`,
      indices: [j + 1],
      pointers: { i, j },
    });
  }

  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
