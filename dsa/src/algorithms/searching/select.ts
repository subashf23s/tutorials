import type { Comparator } from '../../core/comparator';
import type { Counter } from '../../core/counter';
import type { Trace } from '../../core/trace';
import { readAt, swapAt, writeAt } from '../sorting/shared';

export interface SelectOptions {
  counter?: Counter;
  trace?: Trace;
}

function medianOfThree<T>(
  items: readonly T[],
  a: number,
  b: number,
  c: number,
  compare: Comparator<T>,
  counter?: Counter,
): T {
  const first = readAt(items, a, counter);
  const middle = readAt(items, b, counter);
  const last = readAt(items, c, counter);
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
  counter?: Counter,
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

/**
 * Partitions `[low, high)` around pivot. Returns the half-open block of values
 * equal to the pivot: `< less` is smaller, `[less, greater)` is equal,
 * `>= greater` is larger.
 */
function partition<T>(
  items: T[],
  low: number,
  high: number,
  pivot: T,
  compare: Comparator<T>,
  counter?: Counter,
): { less: number; greater: number } {
  let less = low;
  let scan = low;
  let greater = high;

  while (scan < greater) {
    const value = readAt(items, scan, counter);
    const order = compare(value, pivot);
    if (order < 0) {
      swapAt(items, less, scan, counter);
      less++;
      scan++;
    } else if (order > 0) {
      greater--;
      swapAt(items, scan, greater, counter);
    } else {
      scan++;
    }
  }

  return { less, greater };
}

function medianOfMediansValue<T>(
  items: T[],
  low: number,
  high: number,
  compare: Comparator<T>,
  counter?: Counter,
  trace?: Trace,
): T {
  const medians: T[] = [];
  const groupSize = 5;

  for (let start = low; start < high; start += groupSize) {
    const end = Math.min(start + groupSize, high);
    insertionRange(items, start, end, compare, counter);
    medians.push(readAt(items, start + ((end - start) >> 1), counter));
  }

  trace?.emit({
    type: 'medians',
    message: `Medians of ${medians.length} groups`,
    meta: { groups: medians.length },
  });

  // The median of the medians is itself a selection problem. Recursing with
  // the same strategy is what gives the worst-case linear bound.
  return selectValue(medians, medians.length >> 1, compare, { counter, trace }, true);
}

function selectValue<T>(
  items: T[],
  k: number,
  compare: Comparator<T>,
  options: SelectOptions,
  useMedianOfMedians: boolean,
): T {
  const { counter, trace } = options;
  let low = 0;
  let high = items.length;

  while (true) {
    if (high - low <= 1) return readAt(items, low, counter);

    let pivot: T;
    if (useMedianOfMedians && high - low > 5) {
      pivot = medianOfMediansValue(items, low, high, compare, counter, trace);
    } else {
      const mid = low + ((high - low) >> 1);
      pivot = medianOfThree(items, low, mid, high - 1, compare, counter);
    }

    trace?.emit({
      type: 'pivot',
      message: `Pivot ${String(pivot)} for [${low}, ${high})`,
      indices: [low, high - 1],
      meta: { low, high, pivot },
    });

    const { less, greater } = partition(items, low, high, pivot, compare, counter);

    trace?.emit({
      type: 'partition',
      message: `[${low}, ${less}) < pivot, [${greater}, ${high}) > pivot`,
      indices: [less, Math.max(less, greater - 1)],
      meta: { low, less, greater, high },
    });

    if (k < less) high = less;
    else if (k >= greater) low = greater;
    else return pivot;
  }
}

/**
 * Quickselect: expected O(n), in place. Returns the k-th smallest value
 * (zero-based). The array is permuted but not fully sorted.
 */
export function quickSelect<T>(
  items: T[],
  k: number,
  compare: Comparator<T>,
  options: SelectOptions = {},
): T {
  if (k < 0 || k >= items.length) {
    throw new RangeError(`k must be in [0, ${items.length}), got ${k}`);
  }
  const value = selectValue(items, k, compare, options, false);
  options.trace?.emit({ type: 'done', message: `Selected ${String(value)}`, meta: { k } });
  return value;
}

/**
 * Median of medians: worst-case O(n) selection. The constant is larger than
 * quickselect's, which is the whole trade-off.
 */
export function medianOfMedians<T>(
  items: T[],
  k: number,
  compare: Comparator<T>,
  options: SelectOptions = {},
): T {
  if (k < 0 || k >= items.length) {
    throw new RangeError(`k must be in [0, ${items.length}), got ${k}`);
  }
  const value = selectValue(items, k, compare, options, true);
  options.trace?.emit({ type: 'done', message: `Selected ${String(value)}`, meta: { k } });
  return value;
}
