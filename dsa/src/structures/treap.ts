import type { Comparator } from '../core/comparator';

export class TreapNode<T> {
  left: TreapNode<T> | null = null;
  right: TreapNode<T> | null = null;

  constructor(
    public value: T,
    public priority: number,
  ) {}
}

export interface TreapStats {
  rotations: number;
  comparisons: number;
}

/**
 * Treap: a BST ordered by value and a max-heap ordered by priority. With
 * independent random priorities the shape is a random BST, so expected height
 * is O(log n) without storing or checking balance factors.
 */
export class Treap<T> {
  root: TreapNode<T> | null = null;
  private count = 0;
  readonly stats: TreapStats = { rotations: 0, comparisons: 0 };

  constructor(
    private readonly compare: Comparator<T>,
    private readonly priority: (value: T) => number,
  ) {}

  get size(): number {
    return this.count;
  }

  get isEmpty(): boolean {
    return this.count === 0;
  }

  clear(): void {
    this.root = null;
    this.count = 0;
  }

  height(): number {
    const measure = (node: TreapNode<T> | null): number => {
      if (!node) return -1;
      return 1 + Math.max(measure(node.left), measure(node.right));
    };
    return measure(this.root);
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
    const visit = (node: TreapNode<T> | null): void => {
      if (!node) return;
      visit(node.left);
      output.push(node.value);
      visit(node.right);
    };
    visit(this.root);
    return output;
  }

  isValid(): boolean {
    const check = (node: TreapNode<T> | null, low: T | undefined, high: T | undefined): boolean => {
      if (!node) return true;
      if (low !== undefined && this.compare(node.value, low) <= 0) return false;
      if (high !== undefined && this.compare(node.value, high) >= 0) return false;
      if (node.left && node.left.priority > node.priority) return false;
      if (node.right && node.right.priority > node.priority) return false;
      return check(node.left, low, node.value) && check(node.right, node.value, high);
    };
    return check(this.root, undefined, undefined);
  }

  private insertNode(node: TreapNode<T> | null, value: T): { node: TreapNode<T>; inserted: boolean } {
    if (!node) return { node: new TreapNode(value, this.priority(value)), inserted: true };

    this.stats.comparisons++;
    const order = this.compare(value, node.value);
    if (order === 0) return { node, inserted: false };

    if (order < 0) {
      const result = this.insertNode(node.left, value);
      if (!result.inserted) return { node, inserted: false };
      node.left = result.node;
      if (node.left.priority > node.priority) return { node: this.rotateRight(node), inserted: true };
    } else {
      const result = this.insertNode(node.right, value);
      if (!result.inserted) return { node, inserted: false };
      node.right = result.node;
      if (node.right.priority > node.priority) return { node: this.rotateLeft(node), inserted: true };
    }

    return { node, inserted: true };
  }

  private deleteNode(node: TreapNode<T> | null, value: T): { node: TreapNode<T> | null; deleted: boolean } {
    if (!node) return { node: null, deleted: false };

    this.stats.comparisons++;
    const order = this.compare(value, node.value);

    if (order < 0) {
      const result = this.deleteNode(node.left, value);
      if (!result.deleted) return { node, deleted: false };
      node.left = result.node;
      return { node, deleted: true };
    }

    if (order > 0) {
      const result = this.deleteNode(node.right, value);
      if (!result.deleted) return { node, deleted: false };
      node.right = result.node;
      return { node, deleted: true };
    }

    if (!node.left) return { node: node.right, deleted: true };
    if (!node.right) return { node: node.left, deleted: true };

    // Rotate the higher-priority child up, then delete the target from the
    // subtree where it landed. This preserves the heap property.
    if (node.left.priority > node.right.priority) {
      const root = this.rotateRight(node);
      const result = this.deleteNode(root.right, value);
      root.right = result.node;
      return { node: root, deleted: true };
    }

    const root = this.rotateLeft(node);
    const result = this.deleteNode(root.left, value);
    root.left = result.node;
    return { node: root, deleted: true };
  }

  private rotateLeft(node: TreapNode<T>): TreapNode<T> {
    const pivot = node.right!;
    node.right = pivot.left;
    pivot.left = node;
    this.stats.rotations++;
    return pivot;
  }

  private rotateRight(node: TreapNode<T>): TreapNode<T> {
    const pivot = node.left!;
    node.left = pivot.right;
    pivot.right = node;
    this.stats.rotations++;
    return pivot;
  }
}
