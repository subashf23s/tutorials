import { describe, expect, it } from 'vitest';
import { Counter } from '../../src/core/counter';
import { numberComparator, type Comparator } from '../../src/core/comparator';
import { createRng } from '../../src/core/rng';
import { Trace } from '../../src/core/trace';
import type { SortOptions } from '../../src/algorithms/sorting/shared';

export interface Ch07Module {
  mergeSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
  quickSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
  heapSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
  countingSort<T>(items: T[], key: (item: T) => number, options?: SortOptions<T>): T[];
  radixSort<T>(items: T[], key: (item: T) => number, options?: SortOptions<T> & { base?: number }): T[];
}

interface Record {
  key: number;
  id: number;
}

const recordComparator: Comparator<Record> = (a, b) => a.key - b.key;

function sortedNumbers(values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

export function runCh07(name: string, impl: Ch07Module): void {
  describe(`${name} · 07 sorting advanced`, () => {
    it('sorts deterministic random arrays with the comparison sorts', () => {
      const sorts = [
        ['merge', impl.mergeSort],
        ['quick', impl.quickSort],
        ['heap', impl.heapSort],
      ] as const;

      for (const [sortName, sort] of sorts) {
        const rng = createRng(707);
        for (let trial = 0; trial < 20; trial++) {
          const values = Array.from({ length: rng.int(60) }, () => rng.int(50));
          expect(sort([...values], numberComparator), sortName).toEqual(sortedNumbers(values));
        }
      }
    });

    it('sorts empty, singleton, sorted, and duplicate-heavy inputs', () => {
      const cases: number[][] = [[], [1], [1, 2, 3, 4], [4, 3, 2, 1], [2, 2, 2, 1, 1, 3], [0, 0, 0, 0]];
      for (const values of cases) {
        expect(impl.mergeSort([...values], numberComparator)).toEqual(sortedNumbers(values));
        expect(impl.quickSort([...values], numberComparator)).toEqual(sortedNumbers(values));
        expect(impl.heapSort([...values], numberComparator)).toEqual(sortedNumbers(values));
        expect(impl.countingSort([...values], (value) => value)).toEqual(sortedNumbers(values));
        expect(impl.radixSort([...values], (value) => value)).toEqual(sortedNumbers(values));
      }
    });

    it('keeps merge, counting, and radix sort stable', () => {
      const make = (): Record[] =>
        [5, 1, 3, 1, 5, 2, 3, 2].map((key, id) => ({ key, id }));

      const sortedRuns = [
        impl.mergeSort(make(), recordComparator),
        impl.countingSort(make(), (record) => record.key),
        impl.radixSort(make(), (record) => record.key),
      ];

      for (const sorted of sortedRuns) {
        const keys = sorted.map((record) => record.key);
        expect(keys).toEqual([...keys].sort((a, b) => a - b));

        for (const key of [1, 2, 3, 5]) {
          const ids = sorted.filter((record) => record.key === key).map((record) => record.id);
          expect(ids, `key ${key}`).toEqual([...ids].sort((a, b) => a - b));
        }
      }
    });

    it('merge sort stays inside the n log n comparison band', () => {
      const rng = createRng(99);
      const values = Array.from({ length: 256 }, () => rng.int(1000));
      const counter = new Counter();
      impl.mergeSort([...values], counter.comparator(numberComparator), { counter });
      expect(counter.comparisons).toBeGreaterThan(0.7 * 256 * 8);
      expect(counter.comparisons).toBeLessThan(1.5 * 256 * 8);
    });

    it('quick sort handles all-equal input in linear comparisons', () => {
      const values = new Array<number>(128).fill(7);
      const counter = new Counter();
      impl.quickSort([...values], counter.comparator(numberComparator), { counter });
      expect(counter.comparisons).toBeLessThanOrEqual(128 + 8);
    });

    it('quick sort does not degrade to quadratic on sorted input', () => {
      const values = Array.from({ length: 512 }, (_value, index) => index);
      const counter = new Counter();
      impl.quickSort([...values], counter.comparator(numberComparator), { counter });
      // Median-of-three plus 3-way partitioning stays near 1.4 n log2 n,
      // far below the ~n²/2 comparisons a first-element pivot would cause.
      expect(counter.comparisons).toBeLessThan(2.5 * 512 * Math.log2(512));
    });

    it('heap sort stays inside the n log n comparison band on reversed input', () => {
      const values = Array.from({ length: 256 }, (_value, index) => 256 - index);
      const counter = new Counter();
      impl.heapSort(values, counter.comparator(numberComparator), { counter });
      expect(counter.comparisons).toBeGreaterThan(256 * 8 * 0.8);
      expect(counter.comparisons).toBeLessThan(256 * 8 * 2.5);
    });

    it('counting sort is stable and rejects values outside its model', () => {
      const records: Record[] = [2, 0, 2, 0, 1].map((key, id) => ({ key, id }));
      const sorted = impl.countingSort(records, (record) => record.key);
      expect(sorted.filter((record) => record.key === 0).map((record) => record.id)).toEqual([1, 3]);
      expect(sorted.filter((record) => record.key === 2).map((record) => record.id)).toEqual([0, 2]);

      expect(() => impl.countingSort([-1, 2], (value) => value)).toThrow(RangeError);
      expect(() => impl.countingSort([1.5], (value) => value)).toThrow(RangeError);
    });

    it('radix sort works for several bases and rejects negative keys', () => {
      const rng = createRng(4242);
      const values = Array.from({ length: 80 }, () => rng.int(10_000));
      for (const base of [2, 10, 16, 256]) {
        expect(impl.radixSort([...values], (value) => value, { base })).toEqual(sortedNumbers(values));
      }
      expect(() => impl.radixSort([-1], (value) => value)).toThrow(RangeError);
      expect(() => impl.radixSort([1], (value) => value, { base: 1 })).toThrow(RangeError);
    });

    it('mutates and returns the same array', () => {
      const merge = [3, 1, 2];
      expect(impl.mergeSort(merge, numberComparator)).toBe(merge);

      const quick = [3, 1, 2];
      expect(impl.quickSort(quick, numberComparator)).toBe(quick);

      const heap = [3, 1, 2];
      expect(impl.heapSort(heap, numberComparator)).toBe(heap);

      const counting = [3, 1, 2];
      expect(impl.countingSort(counting, (value) => value)).toBe(counting);

      const radix = [3, 1, 2];
      expect(impl.radixSort(radix, (value) => value)).toBe(radix);
    });

    it('emits traces that end in done', () => {
      for (const sort of [impl.mergeSort, impl.quickSort, impl.heapSort]) {
        const trace = new Trace();
        sort([3, 1, 2], numberComparator, { trace });
        expect(trace.events.length).toBeGreaterThan(0);
        expect(trace.events.at(-1)?.type).toBe('done');
      }

      const countingTrace = new Trace();
      impl.countingSort([3, 1, 2], (value) => value, { trace: countingTrace });
      expect(countingTrace.events.at(-1)?.type).toBe('done');

      const radixTrace = new Trace();
      impl.radixSort([3, 1, 2], (value) => value, { trace: radixTrace });
      expect(radixTrace.events.at(-1)?.type).toBe('done');
    });
  });
}
