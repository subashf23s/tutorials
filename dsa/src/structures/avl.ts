import type { Comparator } from '../core/comparator';

export class AVLNode<T> {
  left: AVLNode<T> | null = null;
  right: AVLNode<T> | null = null;
  height = 1;

  constructor(public value: T) {}
}

export interface AVLStats {
  rotations: number;
  comparisons: number;
}

function heightOf<T>(node: AVLNode<T> | null): number {
  return node ? node.height : 0;
}

function updateHeight<T>(node: AVLNode<T>): void {
  node.height = 1 + Math.max(heightOf(node.left), heightOf(node.right));
}

function balanceOf<T>(node: AVLNode<T>): number {
  return heightOf(node.left) - heightOf(node.right);
}

/**
 * AVL tree: every node's child heights differ by at most one. The stored
 * height makes the balance check O(1), and rotations restore the invariant
 * after insert and delete.
 */
export class AVLTree<T> {
  root: AVLNode<T> | null = null;
  private count = 0;
  readonly stats: AVLStats = { rotations: 0, comparisons: 0 };

  constructor(private readonly compare: Comparator<T>) {}

  get size(): number {
    return this.count;
  }

  get isEmpty(): boolean {
    return this.count === 0;
  }

  /** Height in edges: empty -1, leaf 0. */
  height(): number {
    return this.root ? this.root.height - 1 : -1;
  }

  clear(): void {
    this.root = null;
    this.count = 0;
  }

  insert(value: T): boolean {
    const result = this.insertNode(this.root, value);
    if (!result.inserted) return false;
    this.root = result.node;
    this.count++;
    return true;
  }

  delete(value: T): boolean {
    const result = this.deleteNode(this.root, value);
    if (!result.deleted) return false;
    this.root = result.node;
    this.count--;
    return true;
  }

  has(value: T): boolean {
    let node = this.root;
    while (node) {
      this.stats.comparisons++;
      const order = this.compare(value, node.value);
      if (order === 0) return true;
      node = order < 0 ? node.left : node.right;
    }
    return false;
  }

  min(): T | undefined {
    let node = this.root;
    if (!node) return undefined;
    while (node.left) node = node.left;
    return node.value;
  }

  max(): T | undefined {
    let node = this.root;
    if (!node) return undefined;
    while (node.right) node = node.right;
    return node.value;
  }

  toSortedArray(): T[] {
    const output: T[] = [];
    const visit = (node: AVLNode<T> | null): void => {
      if (!node) return;
      visit(node.left);
      output.push(node.value);
      visit(node.right);
    };
    visit(this.root);
    return output;
  }

  /** Checks ordering, stored heights, and the balance factor everywhere. */
  isValid(): boolean {
    const check = (node: AVLNode<T> | null, low: T | undefined, high: T | undefined): boolean => {
      if (!node) return true;
      if (low !== undefined && this.compare(node.value, low) <= 0) return false;
      if (high !== undefined && this.compare(node.value, high) >= 0) return false;
      if (Math.abs(balanceOf(node)) > 1) return false;
      if (node.height !== 1 + Math.max(heightOf(node.left), heightOf(node.right))) return false;
      return check(node.left, low, node.value) && check(node.right, node.value, high);
    };
    return check(this.root, undefined, undefined);
  }

  private insertNode(node: AVLNode<T> | null, value: T): { node: AVLNode<T>; inserted: boolean } {
    if (!node) return { node: new AVLNode(value), inserted: true };

    this.stats.comparisons++;
    const order = this.compare(value, node.value);
    if (order === 0) return { node, inserted: false };

    if (order < 0) {
      const result = this.insertNode(node.left, value);
      if (!result.inserted) return { node, inserted: false };
      node.left = result.node;
    } else {
      const result = this.insertNode(node.right, value);
      if (!result.inserted) return { node, inserted: false };
      node.right = result.node;
    }

    return { node: this.rebalance(node), inserted: true };
  }

  private deleteNode(node: AVLNode<T> | null, value: T): { node: AVLNode<T> | null; deleted: boolean } {
    if (!node) return { node: null, deleted: false };

    this.stats.comparisons++;
    const order = this.compare(value, node.value);

    if (order < 0) {
      const result = this.deleteNode(node.left, value);
      if (!result.deleted) return { node, deleted: false };
      node.left = result.node;
    } else if (order > 0) {
      const result = this.deleteNode(node.right, value);
      if (!result.deleted) return { node, deleted: false };
      node.right = result.node;
    } else {
      if (!node.left) return { node: node.right, deleted: true };
      if (!node.right) return { node: node.left, deleted: true };

      let successor = node.right;
      while (successor.left) successor = successor.left;
      node.value = successor.value;
      const result = this.deleteNode(node.right, successor.value);
      node.right = result.node;
    }

    return { node: this.rebalance(node), deleted: true };
  }

  private rebalance(node: AVLNode<T>): AVLNode<T> {
    updateHeight(node);
    const balance = balanceOf(node);

    if (balance > 1) {
      if (balanceOf(node.left!) < 0) node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }

    if (balance < -1) {
      if (balanceOf(node.right!) > 0) node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }

    return node;
  }

  private rotateRight(node: AVLNode<T>): AVLNode<T> {
    const pivot = node.left!;
    node.left = pivot.right;
    pivot.right = node;
    updateHeight(node);
    updateHeight(pivot);
    this.stats.rotations++;
    return pivot;
  }

  private rotateLeft(node: AVLNode<T>): AVLNode<T> {
    const pivot = node.right!;
    node.right = pivot.left;
    pivot.left = node;
    updateHeight(node);
    updateHeight(pivot);
    this.stats.rotations++;
    return pivot;
  }
}
