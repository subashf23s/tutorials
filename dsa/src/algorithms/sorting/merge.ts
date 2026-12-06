import type { Comparator } from '../../core/comparator';
import type { SortOptions } from './shared';

/**
 * Top-down merge sort. O(n log n) comparisons and O(n) auxiliary space.
 * Stable: equal elements keep their input order because the left run wins ties.
 */
export function mergeSort<T>(items: T[], compare: Comparator<T>, options: SortOptions<T> = {}): T[] {
  if (items.length < 2) {
    options.trace?.emit({ type: 'done', message: 'Already sorted', indices: items.map((_value, index) => index) });
    return items;
  }

  const buffer = new Array<T>(items.length);

  const sort = (low: number, high: number, depth: number): void => {
    if (high - low <= 1) return;
    const mid = (low + high) >> 1;

    options.trace?.emit({
      type: 'divide',
      message: `Split [${low}, ${high}) at ${mid}`,
      indices: [low, mid, high],
      meta: { low, mid, high, depth },
    });

    sort(low, mid, depth + 1);
    sort(mid, high, depth + 1);

    let left = low;
    let right = mid;
    let out = low;

    while (left < mid && right < high) {
      const a = options.counter ? options.counter.read(items, left) : items[left]!;
      const b = options.counter ? options.counter.read(items, right) : items[right]!;
      options.trace?.emit({
        type: 'compare',
        message: `Compare ${String(a)} and ${String(b)}`,
        indices: [left, right],
        pointers: { left, right },
        meta: { depth },
      });
      if (compare(a, b) <= 0) {
        buffer[out++] = a;
        left++;
      } else {
        buffer[out++] = b;
        right++;
      }
    }

    while (left < mid) buffer[out++] = options.counter ? options.counter.read(items, left++) : items[left++]!;
    while (right < high) buffer[out++] = options.counter ? options.counter.read(items, right++) : items[right++]!;

    for (let index = low; index < high; index++) {
      if (options.counter) options.counter.write(items, index, buffer[index]!);
      else items[index] = buffer[index]!;
    }

    options.trace?.emit({
      type: 'merge',
      message: `Merged [${low}, ${high})`,
      indices: [low, high - 1],
      meta: { low, high, depth },
    });
  };

  sort(0, items.length, 0);
  options.trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
