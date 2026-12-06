import { describe, expect, it } from 'vitest';
import { Counter } from '../../src/core/counter';
import { numberComparator, type Comparator } from '../../src/core/comparator';
import { createRng } from '../../src/core/rng';
import { Trace } from '../../src/core/trace';
import type { SelectOptions } from '../../src/algorithms/searching/select';

export interface Ch08Module {
  lowerBound<T>(items: readonly T[], target: T, compare: Comparator<T>, counter?: Counter): number;
  upperBound<T>(items: readonly T[], target: T, compare: Comparator<T>, counter?: Counter): number;
  firstOccurrence<T>(items: readonly T[], target: T, compare: Comparator<T>, counter?: Counter): number;
  lastOccurrence<T>(items: readonly T[], target: T, compare: Comparator<T>, counter?: Counter): number;
  countOccurrences<T>(items: readonly T[], target: T, compare: Comparator<T>, counter?: Counter): number;
  quickSelect<T>(items: T[], k: number, compare: Comparator<T>, options?: SelectOptions): T;
  medianOfMedians<T>(items: T[], k: number, compare: Comparator<T>, options?: SelectOptions): T;
}

function sorted(values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

export function runCh08(name: string, impl: Ch08Module): void {
  describe(`${name} · 08 searching & selection`, () => {
    const duplicates = [1, 2, 2, 2, 3, 5, 5, 9];

    it('places lower and upper bounds on both sides of a duplicate run', () => {
      expect(impl.lowerBound(duplicates, 2, numberComparator)).toBe(1);
      expect(impl.upperBound(duplicates, 2, numberComparator)).toBe(4);
      expect(impl.lowerBound(duplicates, 4, numberComparator)).toBe(5);
      expect(impl.upperBound(duplicates, 4, numberComparator)).toBe(5);
      expect(impl.lowerBound(duplicates, 0, numberComparator)).toBe(0);
      expect(impl.upperBound(duplicates, 99, numberComparator)).toBe(duplicates.length);
      expect(impl.lowerBound([], 1, numberComparator)).toBe(0);
      expect(impl.upperBound([], 1, numberComparator)).toBe(0);
    });

    it('finds first, last, and the size of a duplicate run', () => {
      expect(impl.firstOccurrence(duplicates, 2, numberComparator)).toBe(1);
      expect(impl.lastOccurrence(duplicates, 2, numberComparator)).toBe(3);
      expect(impl.countOccurrences(duplicates, 2, numberComparator)).toBe(3);
      expect(impl.countOccurrences(duplicates, 5, numberComparator)).toBe(2);
      expect(impl.firstOccurrence(duplicates, 4, numberComparator)).toBe(-1);
      expect(impl.lastOccurrence(duplicates, 4, numberComparator)).toBe(-1);
      expect(impl.countOccurrences(duplicates, 4, numberComparator)).toBe(0);
      expect(impl.firstOccurrence([], 1, numberComparator)).toBe(-1);
      expect(impl.lastOccurrence([], 1, numberComparator)).toBe(-1);
      expect(impl.countOccurrences([], 1, numberComparator)).toBe(0);
    });

    it('agrees with a linear scan on random sorted arrays', () => {
      const rng = createRng(808);
      for (let trial = 0; trial < 30; trial++) {
        const values = sorted(Array.from({ length: rng.int(40) }, () => rng.int(12)));
        for (const target of [-1, 0, 3, 6, 11, 12]) {
          const expectedLower = values.filter((value) => value < target).length;
          const expectedUpper = values.filter((value) => value <= target).length;
          expect(impl.lowerBound(values, target, numberComparator)).toBe(expectedLower);
          expect(impl.upperBound(values, target, numberComparator)).toBe(expectedUpper);
          expect(impl.countOccurrences(values, target, numberComparator)).toBe(expectedUpper - expectedLower);
          expect(impl.firstOccurrence(values, target, numberComparator)).toBe(expectedLower < expectedUpper ? expectedLower : -1);
          expect(impl.lastOccurrence(values, target, numberComparator)).toBe(expectedLower < expectedUpper ? expectedUpper - 1 : -1);
        }
      }
    });

    it('uses logarithmic comparisons for bounds', () => {
      const values = Array.from({ length: 1024 }, (_value, index) => index);
      const counter = new Counter();
      impl.lowerBound(values, 700, counter.comparator(numberComparator), counter);
      expect(counter.comparisons).toBeLessThanOrEqual(11);
      expect(counter.comparisons).toBeGreaterThanOrEqual(9);
    });

    it('quickselect returns the k-th value without sorting', () => {
      const rng = createRng(123);
      for (let trial = 0; trial < 20; trial++) {
        const values = Array.from({ length: 1 + rng.int(50) }, () => rng.int(30));
        const expected = sorted(values);
        for (const k of [0, values.length >> 1, values.length - 1]) {
          const copy = [...values];
          expect(impl.quickSelect(copy, k, numberComparator)).toBe(expected[k]);
          expect(sorted(copy)).toEqual(expected);
        }
      }
    });

    it('median of medians returns the same value with a linear bound', () => {
      const rng = createRng(456);
      for (let trial = 0; trial < 10; trial++) {
        const values = Array.from({ length: 1 + rng.int(60) }, () => rng.int(25));
        const expected = sorted(values);
        for (const k of [0, values.length >> 1, values.length - 1]) {
          expect(impl.medianOfMedians([...values], k, numberComparator)).toBe(expected[k]);
        }
      }
    });

    it('handles all-equal input and rejects out-of-range k', () => {
      const values = new Array<number>(40).fill(7);
      expect(impl.quickSelect([...values], 17, numberComparator)).toBe(7);
      expect(impl.medianOfMedians([...values], 0, numberComparator)).toBe(7);
      expect(impl.medianOfMedians([...values], 39, numberComparator)).toBe(7);

      expect(() => impl.quickSelect([1, 2], -1, numberComparator)).toThrow(RangeError);
      expect(() => impl.quickSelect([1, 2], 2, numberComparator)).toThrow(RangeError);
      expect(() => impl.medianOfMedians([], 0, numberComparator)).toThrow(RangeError);
    });

    it('stays linear in comparisons on a large deterministic input', () => {
      const rng = createRng(77);
      const values = Array.from({ length: 512 }, () => rng.int(1000));

      const quickCounter = new Counter();
      impl.quickSelect([...values], 256, quickCounter.comparator(numberComparator), { counter: quickCounter });
      expect(quickCounter.comparisons).toBeLessThan(10 * 512);

      const robustCounter = new Counter();
      impl.medianOfMedians([...values], 256, robustCounter.comparator(numberComparator), { counter: robustCounter });
      expect(robustCounter.comparisons).toBeLessThan(40 * 512);
    });

    it('emits a trace that ends in done', () => {
      const trace = new Trace();
      impl.quickSelect([5, 1, 4, 2, 3], 2, numberComparator, { trace });
      expect(trace.events.length).toBeGreaterThan(0);
      expect(trace.events.at(-1)?.type).toBe('done');
    });
  });
}
