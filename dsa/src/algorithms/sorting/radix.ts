import { readAt, writeAt, type SortOptions } from './shared';

export interface RadixOptions<T> extends SortOptions<T> {
  /** Radix, 2–256. Ten keeps the digit arithmetic legible. */
  base?: number;
}

/**
 * LSD radix sort. Each pass is a stable counting sort on one digit, so the
 * order established by less-significant digits survives. No comparisons.
 */
export function radixSort<T>(
  items: T[],
  key: (item: T) => number,
  options: RadixOptions<T> = {},
): T[] {
  const { counter, trace } = options;
  const base = options.base ?? 10;
  if (!Number.isInteger(base) || base < 2 || base > 256) {
    throw new RangeError(`radix base must be an integer in [2, 256], got ${base}`);
  }

  const n = items.length;
  if (n === 0) {
    trace?.emit({ type: 'done', message: 'Sorted', indices: [] });
    return items;
  }

  let max = 0;
  for (let index = 0; index < n; index++) {
    const value = key(readAt(items, index, counter));
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`radix sort needs non-negative integer keys, got ${value}`);
    }
    if (value > max) max = value;
  }

  const buffer = new Array<T>(n);
  let passes = 0;

  for (let exp = 1; Math.floor(max / exp) > 0; exp *= base) {
    passes++;
    const buckets = new Array<number>(base).fill(0);
    for (let index = 0; index < n; index++) {
      const digit = Math.floor(key(readAt(items, index, counter)) / exp) % base;
      buckets[digit]! += 1;
    }

    let running = 0;
    for (let digit = 0; digit < base; digit++) {
      const count = buckets[digit]!;
      buckets[digit] = running;
      running += count;
    }

    for (let index = 0; index < n; index++) {
      const item = readAt(items, index, counter);
      const digit = Math.floor(key(item) / exp) % base;
      writeAt(buffer, buckets[digit]!, item, counter);
      buckets[digit]! += 1;
    }

    // Copy back so the caller always keeps the array it passed in.
    for (let index = 0; index < n; index++) writeAt(items, index, buffer[index]!, counter);

    trace?.emit({
      type: 'pass',
      message: `Pass ${passes}: digit ${exp}`,
      meta: { exp, passes },
    });
  }

  trace?.emit({ type: 'done', message: `Sorted in ${passes} passes`, indices: items.map((_value, index) => index) });
  return items;
}
