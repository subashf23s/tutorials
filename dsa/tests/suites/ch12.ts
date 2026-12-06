import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { numberComparator, type Comparator } from '../../src/core/comparator';
import { hashNumber } from '../../src/structures/hash';

export interface OrderedLike {
  readonly size: number;
  insert(value: number): boolean;
  has(value: number): boolean;
  min(): number | undefined;
  max(): number | undefined;
  height(): number;
  toSortedArray(): number[];
  isValid(): boolean;
}

export interface AVLLike extends OrderedLike {
  readonly stats: { rotations: number; comparisons: number };
  delete(value: number): boolean;
}

export interface RBLike extends OrderedLike {
  readonly stats: { rotations: number; recolours: number; comparisons: number };
}

export interface TreapLike extends OrderedLike {
  readonly stats: { rotations: number; comparisons: number };
  delete(value: number): boolean;
}

export interface Ch12Module {
  AVLTree: new (compare: Comparator<number>) => AVLLike;
  RedBlackTree: new (compare: Comparator<number>) => RBLike;
  Treap: new (compare: Comparator<number>, priority: (value: number) => number) => TreapLike;
}

function shuffledValues(count: number, seed: number): number[] {
  const rng = createRng(seed);
  const values = Array.from({ length: count }, (_value, index) => index);
  for (let index = values.length - 1; index > 0; index--) {
    const other = rng.int(index + 1);
    const value = values[index]!;
    values[index] = values[other]!;
    values[other] = value;
  }
  return values;
}

function sorted(values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

export function runCh12(name: string, impl: Ch12Module): void {
  describe(`${name} · 12 balanced trees`, () => {
    it('keeps the AVL invariant and a logarithmic height under random inserts', () => {
      const tree = new impl.AVLTree(numberComparator);
      const values = shuffledValues(200, 1212);
      for (const value of values) expect(tree.insert(value)).toBe(true);
      expect(tree.size).toBe(200);
      expect(tree.toSortedArray()).toEqual(sorted(values));
      expect(tree.isValid()).toBe(true);
      expect(tree.height()).toBeLessThanOrEqual(2 * Math.log2(202));
      expect(tree.stats.rotations).toBeGreaterThan(0);
      expect(tree.min()).toBe(0);
      expect(tree.max()).toBe(199);
      expect(tree.insert(50)).toBe(false);
      expect(tree.size).toBe(200);
    });

    it('keeps the AVL invariant through deletions of every case', () => {
      const tree = new impl.AVLTree(numberComparator);
      const values = shuffledValues(120, 3434);
      for (const value of values) tree.insert(value);

      const rng = createRng(5656);
      const remaining = [...values];
      for (let step = 0; step < 60; step++) {
        const at = rng.int(remaining.length);
        const value = remaining.splice(at, 1)[0]!;
        expect(tree.delete(value)).toBe(true);
        expect(tree.delete(value)).toBe(false);
        expect(tree.size).toBe(remaining.length);
        expect(tree.toSortedArray()).toEqual(sorted(remaining));
        expect(tree.isValid()).toBe(true);
      }
    });

    it('keeps AVL height bounded on sequential inserts', () => {
      const tree = new impl.AVLTree(numberComparator);
      for (let value = 1; value <= 256; value++) tree.insert(value);
      expect(tree.height()).toBeLessThanOrEqual(2 * Math.log2(258));
      expect(tree.isValid()).toBe(true);
      expect(tree.toSortedArray()).toEqual(Array.from({ length: 256 }, (_value, index) => index + 1));
    });

    it('keeps the red-black invariants and a logarithmic height', () => {
      const tree = new impl.RedBlackTree(numberComparator);
      const values = shuffledValues(200, 7878);
      for (const value of values) expect(tree.insert(value)).toBe(true);
      expect(tree.size).toBe(200);
      expect(tree.toSortedArray()).toEqual(sorted(values));
      expect(tree.isValid()).toBe(true);
      expect(tree.height()).toBeLessThanOrEqual(2 * Math.log2(201) + 1);
      expect(tree.stats.rotations + tree.stats.recolours).toBeGreaterThan(0);
      expect(tree.min()).toBe(0);
      expect(tree.max()).toBe(199);
      expect(tree.insert(50)).toBe(false);
      expect(tree.has(50)).toBe(true);
      expect(tree.has(999)).toBe(false);
      expect(tree.toSortedArray()[0]).toBe(0);
    });

    it('keeps hidden red-red links and black heights valid on sequential inserts', () => {
      const tree = new impl.RedBlackTree(numberComparator);
      for (let value = 1; value <= 200; value++) tree.insert(value);
      expect(tree.isValid()).toBe(true);
      expect(tree.height()).toBeLessThanOrEqual(2 * Math.log2(201) + 1);
    });

    it('keeps the treap order and heap properties through inserts and deletes', () => {
      const tree = new impl.Treap(numberComparator, hashNumber);
      const values = shuffledValues(200, 9090);
      for (const value of values) expect(tree.insert(value)).toBe(true);
      expect(tree.size).toBe(200);
      expect(tree.toSortedArray()).toEqual(sorted(values));
      expect(tree.isValid()).toBe(true);
      expect(tree.height()).toBeLessThanOrEqual(4 * Math.log2(202) + 2);
      expect(tree.insert(50)).toBe(false);

      const rng = createRng(1919);
      const remaining = [...values];
      for (let step = 0; step < 100; step++) {
        const at = rng.int(remaining.length);
        const value = remaining.splice(at, 1)[0]!;
        expect(tree.delete(value)).toBe(true);
        expect(tree.delete(value)).toBe(false);
        expect(tree.size).toBe(remaining.length);
        expect(tree.toSortedArray()).toEqual(sorted(remaining));
        expect(tree.isValid()).toBe(true);
      }
    });

    it('keeps the treap heap property with colliding priorities', () => {
      const tree = new impl.Treap(numberComparator, () => 7);
      for (const value of [5, 1, 9, 3, 7, 2, 8]) tree.insert(value);
      expect(tree.isValid()).toBe(true);
      expect(tree.toSortedArray()).toEqual([1, 2, 3, 5, 7, 8, 9]);
      expect(tree.delete(5)).toBe(true);
      expect(tree.isValid()).toBe(true);
      expect(tree.toSortedArray()).toEqual([1, 2, 3, 7, 8, 9]);
    });

    it('agrees across all three structures on the same key set', () => {
      const values = shuffledValues(80, 4242);
      const avl = new impl.AVLTree(numberComparator);
      const rb = new impl.RedBlackTree(numberComparator);
      const treap = new impl.Treap(numberComparator, hashNumber);
      for (const value of values) {
        avl.insert(value);
        rb.insert(value);
        treap.insert(value);
      }
      const expected = sorted(values);
      expect(avl.toSortedArray()).toEqual(expected);
      expect(rb.toSortedArray()).toEqual(expected);
      expect(treap.toSortedArray()).toEqual(expected);
      expect(avl.isValid() && rb.isValid() && treap.isValid()).toBe(true);
    });
  });
}
