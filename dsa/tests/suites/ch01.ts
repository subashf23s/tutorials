import { describe, expect, it } from 'vitest';
import { numberComparator } from '../../src/core/comparator';
import { Counter } from '../../src/core/counter';

export interface Ch01Module {
  linearSearch<T>(items: readonly T[], target: T, compare: (a: T, b: T) => number, counter?: Counter): number;
  binarySearch<T>(items: readonly T[], target: T, compare: (a: T, b: T) => number, counter?: Counter): number;
  doublingRatio(f: (n: number) => number, n: number): number;
}

export function runCh01(name: string, impl: Ch01Module): void {
  describe(`${name} · 01 complexity & cost models`, () => {
    const unsorted = [7, 3, 9, 1, 5, 3, 8];

    it('linear search finds values and reports misses', () => {
      expect(impl.linearSearch(unsorted, 9, numberComparator)).toBe(2);
      expect(impl.linearSearch(unsorted, 3, numberComparator)).toBe(1);
      expect(impl.linearSearch(unsorted, 42, numberComparator)).toBe(-1);
      expect(impl.linearSearch([], 1, numberComparator)).toBe(-1);
    });

    it('binary search finds every value in a sorted array', () => {
      const sorted = [1, 2, 3, 4, 5, 6, 7, 8];
      for (let index = 0; index < sorted.length; index++) {
        expect(impl.binarySearch(sorted, sorted[index]!, numberComparator)).toBe(index);
      }
      expect(impl.binarySearch(sorted, 0, numberComparator)).toBe(-1);
      expect(impl.binarySearch(sorted, 9, numberComparator)).toBe(-1);
      expect(impl.binarySearch([], 1, numberComparator)).toBe(-1);
    });

    it('linear search compares once per element until the match', () => {
      const counter = new Counter();
      const compare = counter.comparator(numberComparator);
      impl.linearSearch([10, 20, 30, 40], 40, compare, counter);
      expect(counter.comparisons).toBe(4);
      expect(counter.reads).toBe(4);
    });

    it('binary search uses logarithmic comparisons', () => {
      const sorted = Array.from({ length: 8 }, (_value, index) => index + 1);

      const last = new Counter();
      impl.binarySearch(sorted, 8, last.comparator(numberComparator), last);
      expect(last.comparisons).toBe(4);

      const first = new Counter();
      impl.binarySearch(sorted, 1, first.comparator(numberComparator), first);
      expect(first.comparisons).toBe(3);

      expect(first.comparisons).toBeLessThan(last.comparisons + sorted.length);
    });

    it('classifies growth with doubling ratios', () => {
      expect(impl.doublingRatio((n) => n, 100)).toBe(2);
      expect(impl.doublingRatio((n) => n * n, 100)).toBe(4);
      expect(impl.doublingRatio(() => 7, 100)).toBe(1);
      expect(impl.doublingRatio(() => 0, 100)).toBe(Number.POSITIVE_INFINITY);

      const expected = Math.log2(200) / Math.log2(100);
      expect(impl.doublingRatio((n) => Math.log2(n), 100)).toBeCloseTo(expected, 10);
    });

    it('agrees with indexOf across a deterministic array', () => {
      const values = Array.from({ length: 64 }, (_value, index) => index * 3);
      for (const target of [0, 3, 90, 189, 999]) {
        const expected = values.indexOf(target);
        expect(impl.linearSearch(values, target, numberComparator)).toBe(expected);
        expect(impl.binarySearch(values, target, numberComparator)).toBe(expected);
      }
    });
  });
}
