import { readAt, writeAt, type SortOptions } from './shared';

/**
 * Stable counting sort for small non-negative integer keys.
 *
 * Comparison sorts learn order through `compare`; this one indexes an array by
 * the key itself, so it never compares. That is how it escapes the
 * Omega(n log n) lower bound, and why it only applies to keys with a bounded
 * range.
 */
export function countingSort<T>(
  items: T[],
  key: (item: T) => number,
  options: SortOptions<T> = {},
): T[] {
  const { counter, trace } = options;
  const n = items.length;
  if (n === 0) {
    trace?.emit({ type: 'done', message: 'Sorted', indices: [] });
    return items;
  }

  let max = 0;
  for (let index = 0; index < n; index++) {
    const value = key(readAt(items, index, counter));
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`counting sort needs non-negative integer keys, got ${value}`);
    }
    if (value > max) max = value;
  }

  const starts = new Array<number>(max + 1).fill(0);
  for (let index = 0; index < n; index++) starts[key(readAt(items, index, counter))]! += 1;

  trace?.emit({
    type: 'count',
    message: `Count ${n} keys in [0, ${max}]`,
    meta: { max, buckets: starts.length },
  });

  let running = 0;
  for (let value = 0; value <= max; value++) {
    const count = starts[value]!;
    starts[value] = running;
    running += count;
  }

  const output = new Array<T>(n);
  for (let index = 0; index < n; index++) {
    const item = readAt(items, index, counter);
    const slot = starts[key(item)]!;
    starts[key(item)]! += 1;
    writeAt(output, slot, item, counter);
  }

  for (let index = 0; index < n; index++) writeAt(items, index, output[index]!, counter);

  trace?.emit({ type: 'done', message: 'Sorted', indices: items.map((_value, index) => index) });
  return items;
}
