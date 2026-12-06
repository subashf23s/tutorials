import type { Comparator } from '../src/core/comparator';
import { NotImplementedError } from '../src/core/errors';

/** Chapter 12 exercise: AVL, red-black, and treap invariants. */
export class AVLTree {
  readonly stats = { rotations: 0, comparisons: 0 };

  constructor(_compare: Comparator<number>) {
    throw new NotImplementedError('ch12 AVLTree');
  }

  get size(): number {
    throw new NotImplementedError('ch12 AVLTree.size');
  }

  insert(_value: number): boolean {
    throw new NotImplementedError('ch12 AVLTree.insert');
  }

  delete(_value: number): boolean {
    throw new NotImplementedError('ch12 AVLTree.delete');
  }

  has(_value: number): boolean {
    throw new NotImplementedError('ch12 AVLTree.has');
  }

  min(): number | undefined {
    throw new NotImplementedError('ch12 AVLTree.min');
  }

  max(): number | undefined {
    throw new NotImplementedError('ch12 AVLTree.max');
  }

  height(): number {
    throw new NotImplementedError('ch12 AVLTree.height');
  }

  toSortedArray(): number[] {
    throw new NotImplementedError('ch12 AVLTree.toSortedArray');
  }

  isValid(): boolean {
    throw new NotImplementedError('ch12 AVLTree.isValid');
  }
}

export class RedBlackTree {
  readonly stats = { rotations: 0, recolours: 0, comparisons: 0 };

  constructor(_compare: Comparator<number>) {
    throw new NotImplementedError('ch12 RedBlackTree');
  }

  get size(): number {
    throw new NotImplementedError('ch12 RedBlackTree.size');
  }

  insert(_value: number): boolean {
    throw new NotImplementedError('ch12 RedBlackTree.insert');
  }

  has(_value: number): boolean {
    throw new NotImplementedError('ch12 RedBlackTree.has');
  }

  min(): number | undefined {
    throw new NotImplementedError('ch12 RedBlackTree.min');
  }

  max(): number | undefined {
    throw new NotImplementedError('ch12 RedBlackTree.max');
  }

  height(): number {
    throw new NotImplementedError('ch12 RedBlackTree.height');
  }

  toSortedArray(): number[] {
    throw new NotImplementedError('ch12 RedBlackTree.toSortedArray');
  }

  isValid(): boolean {
    throw new NotImplementedError('ch12 RedBlackTree.isValid');
  }
}

export class Treap {
  readonly stats = { rotations: 0, comparisons: 0 };

  constructor(_compare: Comparator<number>, _priority: (value: number) => number) {
    throw new NotImplementedError('ch12 Treap');
  }

  get size(): number {
    throw new NotImplementedError('ch12 Treap.size');
  }

  insert(_value: number): boolean {
    throw new NotImplementedError('ch12 Treap.insert');
  }

  delete(_value: number): boolean {
    throw new NotImplementedError('ch12 Treap.delete');
  }

  has(_value: number): boolean {
    throw new NotImplementedError('ch12 Treap.has');
  }

  min(): number | undefined {
    throw new NotImplementedError('ch12 Treap.min');
  }

  max(): number | undefined {
    throw new NotImplementedError('ch12 Treap.max');
  }

  height(): number {
    throw new NotImplementedError('ch12 Treap.height');
  }

  toSortedArray(): number[] {
    throw new NotImplementedError('ch12 Treap.toSortedArray');
  }

  isValid(): boolean {
    throw new NotImplementedError('ch12 Treap.isValid');
  }
}
