import type { Comparator } from '../../core/comparator';
import { readAt, swapAt, type SortOptions } from './shared';

/**
 * Heapsort: build a max-heap in place, then repeatedly move the root to the
 * end. O(n log n) comparisons in every case, O(1) extra space, not stable.
 */
export function heapSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  const { counter, trace } = options;
  const n = items.length;

  const siftDown = (root: number, end: number): void => {
    let parent = root;
    while (true) {
      const left = parent * 2 + 1;
      if (left >= end) return;
      const right = left + 1;
      let largest = left;

      if (right < end) {
        const leftValue = readAt(items, left, counter);
        const rightValue = readAt(items, right, counter);
        if (compare(leftValue, rightValue) < 0) largest = right;
      }

      const childValue = readAt(items, largest, counter);
      const parentValue = readAt(items, parent, counter);
      if (compare(parentValue, childValue) >= 0) return;

      swapAt(items, parent, largest, counter);
      trace?.emit({
        type: 'sift',
        message: `Sift ${String(childValue)} above ${String(parentValue)}`,
        indices: [parent, largest],
        pointers: { parent, largest },
      });
      parent = largest;
    }
  };

  for (let root = (n >> 1) - 1; root >= 0; root--) siftDown(root, n);
  trace?.emit({ type: 'build', message: 'Max-heap built', indices: [0], meta: { n } });

  for (let end = n - 1; end > 0; end--) {
    swapAt(items, 0, end, counter);
    trace?.emit({
      type: 'extract',
      message: `Move the maximum to ${end}`,
      indices: [0, end],
      pointers: { end },
    });
    siftDown(0, end);
  }

  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
