import { describe, expect, it } from 'vitest';
import type { Counter } from '../../src/core/counter';
import type { CacheStats } from '../../src/systems/cache-sim';

export interface DynamicArrayLike<T> {
  readonly length: number;
  readonly capacity: number;
  readonly loadFactor: number;
  readonly stats: { grows: number; shrinks: number; copies: number };
  get(index: number): T | undefined;
  set(index: number, value: T): void;
  push(value: T): void;
  pop(): T | undefined;
  insert(index: number, value: T): void;
  remove(index: number): T | undefined;
  indexOf(value: T): number;
  toArray(): T[];
}

export interface Ch02Module {
  createDynamicArray<T>(initialCapacity?: number, counter?: Counter): DynamicArrayLike<T>;
  simulateTraversal(
    matrix: readonly (readonly number[])[],
    order: 'row' | 'column',
    cacheLines?: number,
    lineSize?: number,
  ): CacheStats;
}

export function runCh02(name: string, impl: Ch02Module): void {
  describe(`${name} · 02 arrays & memory layout`, () => {
    function fill(count: number, initialCapacity = 8, counter?: Counter): DynamicArrayLike<number> {
      const array = impl.createDynamicArray<number>(initialCapacity, counter);
      for (let value = 0; value < count; value++) array.push(value);
      return array;
    }

    it('grows contiguously and preserves order', () => {
      const array = fill(100);
      expect(array.length).toBe(100);
      expect(array.capacity).toBeGreaterThanOrEqual(100);
      expect(array.toArray()).toEqual(Array.from({ length: 100 }, (_value, index) => index));
    });

    it('doubles capacity and records copies', () => {
      const array = impl.createDynamicArray<number>(8);
      for (let value = 0; value < 9; value++) array.push(value);
      expect(array.capacity).toBe(16);
      expect(array.stats.grows).toBe(1);
      expect(array.stats.copies).toBe(8);
      expect(array.stats.shrinks).toBe(0);
    });

    it('keeps amortized growth cheap', () => {
      const array = fill(256);
      expect(array.stats.copies).toBeLessThanOrEqual(2 * 256);
      expect(array.stats.grows).toBeGreaterThan(0);
    });

    it('supports get, set, insert, remove, and indexOf', () => {
      const array = impl.createDynamicArray<number>();
      array.push(10);
      array.push(20);
      array.push(30);
      expect(array.get(1)).toBe(20);
      expect(array.get(9)).toBeUndefined();
      array.set(1, 25);
      expect(array.get(1)).toBe(25);
      array.insert(1, 15);
      expect(array.toArray()).toEqual([10, 15, 25, 30]);
      expect(array.remove(2)).toBe(25);
      expect(array.toArray()).toEqual([10, 15, 30]);
      expect(array.indexOf(30)).toBe(2);
      expect(array.indexOf(99)).toBe(-1);
    });

    it('shrinks after a long run of pops', () => {
      const array = fill(128);
      while (array.length > 8) array.pop();
      expect(array.length).toBe(8);
      expect(array.capacity).toBeLessThanOrEqual(32);
      expect(array.stats.shrinks).toBeGreaterThan(0);
    });

    it('behaves like a plain array under a deterministic operation mix', () => {
      const array = impl.createDynamicArray<number>(2);
      const reference: number[] = [];
      for (let index = 0; index < 40; index++) {
        array.push(index * index);
        reference.push(index * index);
      }
      for (let index = 0; index < reference.length; index += 3) {
        expect(array.get(index)).toBe(reference[index]);
      }
      for (let index = 0; index < 10; index++) {
        expect(array.remove(0)).toBe(reference.shift());
      }
      expect(array.toArray()).toEqual(reference);
    });

    it('counts row-major and column-major cache behaviour', () => {
      const size = 32;
      const matrix = Array.from({ length: size }, (_row, row) =>
        Array.from({ length: size }, (_column, column) => row * size + column),
      );

      const row = impl.simulateTraversal(matrix, 'row', 8, 8);
      const column = impl.simulateTraversal(matrix, 'column', 8, 8);

      expect(row.accesses).toBe(size * size);
      expect(column.accesses).toBe(size * size);
      expect(row.hits + row.misses).toBe(size * size);
      expect(row.hits).toBeGreaterThan(column.hits);
      expect(row.misses).toBeLessThan(column.misses);
    });

    it('counts a short sequential scan exactly', () => {
      const matrix = [Array.from({ length: 16 }, (_value, index) => index)];
      const stats = impl.simulateTraversal(matrix, 'row', 2, 8);
      expect(stats).toEqual({ hits: 14, misses: 2, accesses: 16 });
    });

    it('handles an empty and a single-cell matrix', () => {
      expect(impl.simulateTraversal([], 'row', 4, 4)).toEqual({ hits: 0, misses: 0, accesses: 0 });
      expect(impl.simulateTraversal([[7]], 'column', 4, 4)).toEqual({ hits: 0, misses: 1, accesses: 1 });
    });
  });
}
