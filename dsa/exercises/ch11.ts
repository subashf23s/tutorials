import type { Comparator } from '../src/core/comparator';
import { NotImplementedError } from '../src/core/errors';
import type { TreeNode } from '../src/structures/binary-tree';

/** Chapter 11 exercise: traversals, a BST, and the invariants behind them. */
export function buildTree(_values: readonly (number | null)[]): TreeNode<number> | null {
  throw new NotImplementedError('ch11 buildTree');
}

export function preorder(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 preorder');
}

export function inorder(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 inorder');
}

export function postorder(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 postorder');
}

export function levelOrder(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 levelOrder');
}

export function preorderIterative(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 preorderIterative');
}

export function inorderIterative(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 inorderIterative');
}

export function postorderIterative(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 postorderIterative');
}

export function levelOrderIterative(_root: TreeNode<number> | null): number[] {
  throw new NotImplementedError('ch11 levelOrderIterative');
}

export class BinarySearchTree {
  readonly root: TreeNode<number> | null = null;

  constructor(_compare: Comparator<number>) {
    throw new NotImplementedError('ch11 BinarySearchTree');
  }

  get size(): number {
    throw new NotImplementedError('ch11 BinarySearchTree.size');
  }

  get isEmpty(): boolean {
    throw new NotImplementedError('ch11 BinarySearchTree.isEmpty');
  }

  insert(_value: number): boolean {
    throw new NotImplementedError('ch11 BinarySearchTree.insert');
  }

  has(_value: number): boolean {
    throw new NotImplementedError('ch11 BinarySearchTree.has');
  }

  delete(_value: number): boolean {
    throw new NotImplementedError('ch11 BinarySearchTree.delete');
  }

  min(): number | undefined {
    throw new NotImplementedError('ch11 BinarySearchTree.min');
  }

  max(): number | undefined {
    throw new NotImplementedError('ch11 BinarySearchTree.max');
  }

  height(): number {
    throw new NotImplementedError('ch11 BinarySearchTree.height');
  }

  toSortedArray(): number[] {
    throw new NotImplementedError('ch11 BinarySearchTree.toSortedArray');
  }

  successor(_value: number): number | undefined {
    throw new NotImplementedError('ch11 BinarySearchTree.successor');
  }

  predecessor(_value: number): number | undefined {
    throw new NotImplementedError('ch11 BinarySearchTree.predecessor');
  }

  isValid(): boolean {
    throw new NotImplementedError('ch11 BinarySearchTree.isValid');
  }

  clear(): void {
    throw new NotImplementedError('ch11 BinarySearchTree.clear');
  }
}
