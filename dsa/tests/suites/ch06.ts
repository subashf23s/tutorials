import { describe, expect, it } from 'vitest';
import type { Comparator } from '../../src/core/comparator';
import { Counter } from '../../src/core/counter';
import { numberComparator } from '../../src/core/comparator';
import { createRng } from '../../src/core/rng';
import type { SortOptions } from '../../src/algorithms/sorting/shared';
import { Trace } from '../../src/core/trace';

export interface Ch06Module {
  insertionSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
  selectionSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
  bubbleSort<T>(items: T[], compare: Comparator<T>, options?: SortOptions<T>): T[];
}

interface Record {
  key: number;
  id: number;
}

const recordComparator: Comparator<Record> = (a, b) => a.key - b.key;

export function runCh06(name: string, impl: Ch06Module): void {
  describe(`${name} · 06 sorting basics`, () => {
    const sorts = [
      ['insertion', impl.insertionSort],
      ['selection', impl.selectionSort],
      ['bubble', impl.bubbleSort],
    ] as const;

    it('sorts deterministic random arrays', () => {
      for (const [sortName, sort] of sorts) {
        const rng = createRng(1234);
        for (let trial = 0; trial < 20; trial++) {
          const items = Array.from({ length: 1 + rng.int(40) }, () => rng.int(100));
          const expected = [...items].sort((a, b) => a - b);
          expect(sort([...items], numberComparator), sortName).toEqual(expected);
        }
      }
    });

    it('handles empty, singleton, and duplicate-heavy inputs', () => {
      for (const [, sort] of sorts) {
        expect(sort([], numberComparator)).toEqual([]);
        expect(sort([7], numberComparator)).toEqual([7]);
        expect(sort([3, 3, 3, 3], numberComparator)).toEqual([3, 3, 3, 3]);
        expect(sort([2, 1, 2, 1, 2], numberComparator)).toEqual([1, 1, 2, 2, 2]);
      }
    });

    it('sorts in place and returns the same array', () => {
      for (const [, sort] of sorts) {
        const items = [3, 1, 2];
        expect(sort(items, numberComparator)).toBe(items);
      }
    });

    it('keeps equal keys stable in insertion and bubble sort', () => {
      const make = (): Record[] => [
        { key: 2, id: 0 },
        { key: 1, id: 1 },
        { key: 2, id: 2 },
        { key: 1, id: 3 },
        { key: 2, id: 4 },
      ];
      for (const sort of [impl.insertionSort, impl.bubbleSort]) {
        const sorted = sort(make(), recordComparator);
        expect(sorted.filter((record) => record.key === 1).map((record) => record.id)).toEqual([1, 3]);
        expect(sorted.filter((record) => record.key === 2).map((record) => record.id)).toEqual([0, 2, 4]);
      }
    });

    it('counts insertion sort comparisons by input shape', () => {
      const sorted = Array.from({ length: 16 }, (_value, index) => index);
      const sortedCounter = new Counter();
      impl.insertionSort([...sorted], sortedCounter.comparator(numberComparator), { counter: sortedCounter });
      expect(sortedCounter.comparisons).toBe(15);

      const reversed = [...sorted].reverse();
      const reversedCounter = new Counter();
      impl.insertionSort(reversed, reversedCounter.comparator(numberComparator), { counter: reversedCounter });
      expect(reversedCounter.comparisons).toBe(120);
    });

    it('selection sort always performs n(n-1)/2 comparisons', () => {
      const sorted = Array.from({ length: 16 }, (_value, index) => index);
      for (const input of [sorted, [...sorted].reverse()]) {
        const counter = new Counter();
        impl.selectionSort([...input], counter.comparator(numberComparator), { counter });
        expect(counter.comparisons).toBe(120);
      }
    });

    it('bubble sort exits early on sorted input', () => {
      const sorted = Array.from({ length: 16 }, (_value, index) => index);
      const counter = new Counter();
      impl.bubbleSort([...sorted], counter.comparator(numberComparator), { counter });
      expect(counter.comparisons).toBe(15);
      expect(counter.swaps).toBe(0);

      const reversed = [...sorted].reverse();
      const reversedCounter = new Counter();
      impl.bubbleSort(reversed, reversedCounter.comparator(numberComparator), { counter: reversedCounter });
      expect(reversedCounter.comparisons).toBe(120);
      expect(reversedCounter.swaps).toBe(120);
    });

    it('emits a trace that ends in done', () => {
      const trace = new Trace();
      impl.insertionSort([3, 1, 2], numberComparator, { trace });
      expect(trace.events.length).toBeGreaterThan(0);
      expect(trace.events.at(-1)?.type).toBe('done');
    });
  });
}
