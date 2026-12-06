import type { Comparator } from '../core/comparator';

export type RBColor = 'red' | 'black';

export class RBNode<T> {
  left: RBNode<T> | null = null;
  right: RBNode<T> | null = null;
  parent: RBNode<T> | null = null;
  color: RBColor = 'red';

  constructor(public value: T) {}
}

export interface RBStats {
  rotations: number;
  recolours: number;
  comparisons: number;
}

/**
 * Red-black tree, insertion and invariant checking.
 *
 * Deletion is deliberately omitted: it is a long case analysis that teaches
 * less than insertion does. The trade-off discussion in the lesson explains
 * what deletion would add and why production libraries still ship it.
 */
export class RedBlackTree<T> {
  root: RBNode<T> | null = null;
  private count = 0;
  readonly stats: RBStats = { rotations: 0, recolours: 0, comparisons: 0 };

  constructor(private readonly compare: Comparator<T>) {}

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
    const measure = (node: RBNode<T> | null): number => {
      if (!node) return -1;
      return 1 + Math.max(measure(node.left), measure(node.right));
    };
    return measure(this.root);
  }

  insert(value: T): boolean {
    const node = new RBNode(value);
    let parent: RBNode<T> | null = null;
    let current = this.root;

    while (current) {
      this.stats.comparisons++;
      const order = this.compare(value, current.value);
      if (order === 0) return false;
      parent = current;
      current = order < 0 ? current.left : current.right;
    }

    node.parent = parent;
    if (!parent) this.root = node;
    else if (this.compare(value, parent.value) < 0) parent.left = node;
    else parent.right = node;

    this.count++;
    this.fixInsert(node);
    if (this.root) this.root.color = 'black';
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
    const visit = (node: RBNode<T> | null): void => {
      if (!node) return;
      visit(node.left);
      output.push(node.value);
      visit(node.right);
    };
    visit(this.root);
    return output;
  }

  /**
   * Checks the five red-black properties that matter for lookup:
   * BST order, a black root, no red node with a red child, and equal black
   * height on every path. Parent pointers are checked too.
   */
  isValid(): boolean {
    const check = (
      node: RBNode<T> | null,
      low: T | undefined,
      high: T | undefined,
    ): { valid: boolean; blackHeight: number } => {
      if (!node) return { valid: true, blackHeight: 0 };

      if (low !== undefined && this.compare(node.value, low) <= 0) return { valid: false, blackHeight: 0 };
      if (high !== undefined && this.compare(node.value, high) >= 0) return { valid: false, blackHeight: 0 };
      if (node.left && node.left.parent !== node) return { valid: false, blackHeight: 0 };
      if (node.right && node.right.parent !== node) return { valid: false, blackHeight: 0 };
      if (node.color === 'red' && (node.left?.color === 'red' || node.right?.color === 'red')) {
        return { valid: false, blackHeight: 0 };
      }

      const left = check(node.left, low, node.value);
      if (!left.valid) return left;
      const right = check(node.right, node.value, high);
      if (!right.valid) return right;
      if (left.blackHeight !== right.blackHeight) return { valid: false, blackHeight: 0 };

      return {
        valid: true,
        blackHeight: left.blackHeight + (node.color === 'black' ? 1 : 0),
      };
    };

    if (this.root && (this.root.color !== 'black' || this.root.parent !== null)) return false;
    return check(this.root, undefined, undefined).valid;
  }

  private fixInsert(input: RBNode<T>): void {
    let node = input;

    while (node.parent && node.parent.color === 'red') {
      const parent = node.parent;
      const grand = parent.parent!;

      if (parent === grand.left) {
        const uncle = grand.right;
        if (uncle && uncle.color === 'red') {
          parent.color = 'black';
          uncle.color = 'black';
          grand.color = 'red';
          this.stats.recolours += 3;
          node = grand;
        } else {
          if (node === parent.right) {
            node = parent;
            this.rotateLeft(node);
          }
          node.parent!.color = 'black';
          node.parent!.parent!.color = 'red';
          this.stats.recolours += 2;
          this.rotateRight(node.parent!.parent!);
        }
      } else {
        const uncle = grand.left;
        if (uncle && uncle.color === 'red') {
          parent.color = 'black';
          uncle.color = 'black';
          grand.color = 'red';
          this.stats.recolours += 3;
          node = grand;
        } else {
          if (node === parent.left) {
            node = parent;
            this.rotateRight(node);
          }
          node.parent!.color = 'black';
          node.parent!.parent!.color = 'red';
          this.stats.recolours += 2;
          this.rotateLeft(node.parent!.parent!);
        }
      }
    }
  }

  private rotateLeft(node: RBNode<T>): void {
    const pivot = node.right!;
    node.right = pivot.left;
    if (pivot.left) pivot.left.parent = node;

    pivot.parent = node.parent;
    if (!node.parent) this.root = pivot;
    else if (node === node.parent.left) node.parent.left = pivot;
    else node.parent.right = pivot;

    pivot.left = node;
    node.parent = pivot;
    this.stats.rotations++;
  }

  private rotateRight(node: RBNode<T>): void {
    const pivot = node.left!;
    node.left = pivot.right;
    if (pivot.right) pivot.right.parent = node;

    pivot.parent = node.parent;
    if (!node.parent) this.root = pivot;
    else if (node === node.parent.right) node.parent.right = pivot;
    else node.parent.left = pivot;

    pivot.right = node;
    node.parent = pivot;
    this.stats.rotations++;
  }
}
