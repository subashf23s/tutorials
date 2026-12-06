import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import type { TreeNode } from '../../src/structures/binary-tree';
import { numberComparator, type Comparator } from '../../src/core/comparator';

export interface BSTLike {
  readonly size: number;
  readonly isEmpty: boolean;
  readonly root: TreeNode<number> | null;
  insert(value: number): boolean;
  has(value: number): boolean;
  delete(value: number): boolean;
  min(): number | undefined;
  max(): number | undefined;
  height(): number;
  toSortedArray(): number[];
  successor(value: number): number | undefined;
  predecessor(value: number): number | undefined;
  isValid(): boolean;
  clear(): void;
}

export interface Ch11Module {
  buildTree(values: readonly (number | null)[]): TreeNode<number> | null;
  preorder(root: TreeNode<number> | null): number[];
  inorder(root: TreeNode<number> | null): number[];
  postorder(root: TreeNode<number> | null): number[];
  levelOrder(root: TreeNode<number> | null): number[];
  preorderIterative(root: TreeNode<number> | null): number[];
  inorderIterative(root: TreeNode<number> | null): number[];
  postorderIterative(root: TreeNode<number> | null): number[];
  levelOrderIterative(root: TreeNode<number> | null): number[];
  BinarySearchTree: new (compare: Comparator<number>) => BSTLike;
}

const LEVEL_ORDER = [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13] as const;

export function runCh11(name: string, impl: Ch11Module): void {
  describe(`${name} · 11 trees & traversals`, () => {
    it('visits a known tree in all four orders', () => {
      const root = impl.buildTree(LEVEL_ORDER);
      expect(impl.preorder(root)).toEqual([8, 3, 1, 6, 4, 7, 10, 14, 13]);
      expect(impl.inorder(root)).toEqual([1, 3, 4, 6, 7, 8, 10, 13, 14]);
      expect(impl.postorder(root)).toEqual([1, 4, 7, 6, 3, 13, 14, 10, 8]);
      expect(impl.levelOrder(root)).toEqual([8, 3, 10, 1, 6, 14, 4, 7, 13]);
    });

    it('treats an empty tree as empty in every traversal', () => {
      for (const traversal of [
        impl.preorder,
        impl.inorder,
        impl.postorder,
        impl.levelOrder,
        impl.preorderIterative,
        impl.inorderIterative,
        impl.postorderIterative,
        impl.levelOrderIterative,
      ]) {
        expect(traversal(null)).toEqual([]);
      }
    });

    it('makes iterative and recursive traversals agree on random shapes', () => {
      const rng = createRng(1111);
      for (let trial = 0; trial < 25; trial++) {
        const values: Array<number | null> = [];
        const size = 1 + rng.int(30);
        values.push(rng.int(100));
        for (let index = 1; index < size; index++) {
          values.push(rng.int(4) === 0 ? null : rng.int(100));
        }
        const root = impl.buildTree(values);
        expect(impl.preorderIterative(root)).toEqual(impl.preorder(root));
        expect(impl.inorderIterative(root)).toEqual(impl.inorder(root));
        expect(impl.postorderIterative(root)).toEqual(impl.postorder(root));
        expect(impl.levelOrderIterative(root)).toEqual(impl.levelOrder(root));
      }
    });

    it('maintains the BST order, size, and extrema', () => {
      const tree = new impl.BinarySearchTree(numberComparator);
      expect(tree.isEmpty).toBe(true);
      expect(tree.size).toBe(0);
      expect(tree.min()).toBeUndefined();
      expect(tree.max()).toBeUndefined();
      expect(tree.height()).toBe(-1);

      for (const value of [8, 3, 10, 1, 6, 14, 4, 7, 13]) {
        expect(tree.insert(value)).toBe(true);
      }
      expect(tree.insert(6)).toBe(false);
      expect(tree.size).toBe(9);
      expect(tree.toSortedArray()).toEqual([1, 3, 4, 6, 7, 8, 10, 13, 14]);
      expect(tree.min()).toBe(1);
      expect(tree.max()).toBe(14);
      expect(tree.height()).toBe(3);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(9)).toBe(false);
      expect(tree.isValid()).toBe(true);
    });

    it('finds successors and predecessors in sorted position', () => {
      const tree = new impl.BinarySearchTree(numberComparator);
      const values = [8, 3, 10, 1, 6, 14, 4, 7, 13];
      for (const value of values) tree.insert(value);

      const sorted = [...values].sort((a, b) => a - b);
      for (let index = 0; index < sorted.length; index++) {
        expect(tree.successor(sorted[index]!)).toBe(sorted[index + 1]);
        expect(tree.predecessor(sorted[index]!)).toBe(sorted[index - 1]);
      }
      expect(tree.successor(999)).toBeUndefined();
      expect(tree.predecessor(999)).toBeUndefined();
    });

    it('deletes leaves, one-child nodes, two-child nodes, and the root', () => {
      const build = (): BSTLike => {
        const tree = new impl.BinarySearchTree(numberComparator);
        for (const value of [8, 3, 10, 1, 6, 14, 4, 7, 13]) tree.insert(value);
        return tree;
      };

      const leaf = build();
      expect(leaf.delete(4)).toBe(true);
      expect(leaf.toSortedArray()).toEqual([1, 3, 6, 7, 8, 10, 13, 14]);
      expect(leaf.isValid()).toBe(true);

      const oneChild = build();
      expect(oneChild.delete(14)).toBe(true);
      expect(oneChild.toSortedArray()).toEqual([1, 3, 4, 6, 7, 8, 10, 13]);
      expect(oneChild.isValid()).toBe(true);

      const twoChildren = build();
      expect(twoChildren.delete(3)).toBe(true);
      expect(twoChildren.toSortedArray()).toEqual([1, 4, 6, 7, 8, 10, 13, 14]);
      expect(twoChildren.size).toBe(8);
      expect(twoChildren.isValid()).toBe(true);

      const root = build();
      expect(root.delete(8)).toBe(true);
      expect(root.toSortedArray()).toEqual([1, 3, 4, 6, 7, 10, 13, 14]);
      expect(root.root?.value).toBe(10);
      expect(root.isValid()).toBe(true);
      expect(root.delete(8)).toBe(false);
    });

    it('agrees with a sorted array under random insertions and deletions', () => {
      const rng = createRng(2222);
      const tree = new impl.BinarySearchTree(numberComparator);
      const model: number[] = [];

      for (let step = 0; step < 200; step++) {
        const value = rng.int(40);
        if (rng.int(3) !== 0) {
          const inserted = tree.insert(value);
          const expected = !model.includes(value);
          expect(inserted).toBe(expected);
          if (expected) model.push(value);
        } else {
          const removed = tree.delete(value);
          const at = model.indexOf(value);
          expect(removed).toBe(at >= 0);
          if (at >= 0) model.splice(at, 1);
        }

        model.sort((a, b) => a - b);
        expect(tree.size).toBe(model.length);
        expect(tree.toSortedArray()).toEqual(model);
        expect(tree.isValid()).toBe(true);
        if (model.length > 0) {
          expect(tree.min()).toBe(model[0]);
          expect(tree.max()).toBe(model[model.length - 1]);
        }
      }
    });

    it('detects a broken ordering invariant', () => {
      const tree = new impl.BinarySearchTree(numberComparator);
      for (const value of [8, 3, 10]) tree.insert(value);
      expect(tree.isValid()).toBe(true);
      tree.root!.left!.value = 99;
      expect(tree.isValid()).toBe(false);
    });
  });
}
