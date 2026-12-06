import type { Comparator } from '../core/comparator';

/* ------------------------------------------------------------------ nodes */

export class TreeNode<T> {
  left: TreeNode<T> | null = null;
  right: TreeNode<T> | null = null;
  parent: TreeNode<T> | null = null;

  constructor(public value: T) {}
}

function attach<T>(parent: TreeNode<T>, child: TreeNode<T>): void {
  child.parent = parent;
}

/* -------------------------------------------------------------- building */

/** Build a tree from level-order values; null marks a missing child. */
export function buildTree<T>(values: readonly (T | null)[]): TreeNode<T> | null {
  if (values.length === 0 || values[0] == null) return null;

  const root = new TreeNode(values[0]);
  const queue: TreeNode<T>[] = [root];
  let head = 0;
  let index = 1;

  while (head < queue.length && index < values.length) {
    const node = queue[head++]!;

    const left = values[index++];
    if (left != null) {
      const child = new TreeNode(left);
      attach(node, child);
      node.left = child;
      queue.push(child);
    }

    if (index >= values.length) break;
    const right = values[index++];
    if (right != null) {
      const child = new TreeNode(right);
      attach(node, child);
      node.right = child;
      queue.push(child);
    }
  }

  return root;
}

/* ------------------------------------------------------------ traversals */

export function preorder<T>(root: TreeNode<T> | null): T[] {
  const output: T[] = [];
  const visit = (node: TreeNode<T> | null): void => {
    if (!node) return;
    output.push(node.value);
    visit(node.left);
    visit(node.right);
  };
  visit(root);
  return output;
}

export function inorder<T>(root: TreeNode<T> | null): T[] {
  const output: T[] = [];
  const visit = (node: TreeNode<T> | null): void => {
    if (!node) return;
    visit(node.left);
    output.push(node.value);
    visit(node.right);
  };
  visit(root);
  return output;
}

export function postorder<T>(root: TreeNode<T> | null): T[] {
  const output: T[] = [];
  const visit = (node: TreeNode<T> | null): void => {
    if (!node) return;
    visit(node.left);
    visit(node.right);
    output.push(node.value);
  };
  visit(root);
  return output;
}

export function levelOrder<T>(root: TreeNode<T> | null): T[] {
  if (!root) return [];
  const output: T[] = [];
  const queue: TreeNode<T>[] = [root];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++]!;
    output.push(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return output;
}

export function preorderIterative<T>(root: TreeNode<T> | null): T[] {
  if (!root) return [];
  const output: T[] = [];
  const stack: TreeNode<T>[] = [root];
  while (stack.length > 0) {
    const node = stack.pop()!;
    output.push(node.value);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return output;
}

export function inorderIterative<T>(root: TreeNode<T> | null): T[] {
  const output: T[] = [];
  const stack: TreeNode<T>[] = [];
  let node = root;

  while (node || stack.length > 0) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop()!;
    output.push(node.value);
    node = node.right;
  }

  return output;
}

export function postorderIterative<T>(root: TreeNode<T> | null): T[] {
  if (!root) return [];
  // Root-right-left, then reverse.
  const output: T[] = [];
  const stack: TreeNode<T>[] = [root];
  while (stack.length > 0) {
    const node = stack.pop()!;
    output.push(node.value);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  output.reverse();
  return output;
}

export function levelOrderIterative<T>(root: TreeNode<T> | null): T[] {
  return levelOrder(root);
}

/* ------------------------------------------------------------------- BST */

/**
 * Unbalanced binary search tree with parent pointers. Parent links make
 * successor/predecessor and deletion by transplant straightforward, at the
 * cost of one extra pointer to maintain on every structural change.
 */
export class BinarySearchTree<T> {
  root: TreeNode<T> | null = null;
  private count = 0;

  constructor(private readonly compare: Comparator<T>) {}

  get size(): number {
    return this.count;
  }

  get isEmpty(): boolean {
    return this.count === 0;
  }

  insert(value: T): boolean {
    if (!this.root) {
      this.root = new TreeNode(value);
      this.count = 1;
      return true;
    }

    let node = this.root;
    while (true) {
      const order = this.compare(value, node.value);
      if (order === 0) return false;
      if (order < 0) {
        if (!node.left) {
          const child = new TreeNode(value);
          child.parent = node;
          node.left = child;
          this.count++;
          return true;
        }
        node = node.left;
      } else {
        if (!node.right) {
          const child = new TreeNode(value);
          child.parent = node;
          node.right = child;
          this.count++;
          return true;
        }
        node = node.right;
      }
    }
  }

  find(value: T): TreeNode<T> | null {
    let node = this.root;
    while (node) {
      const order = this.compare(value, node.value);
      if (order === 0) return node;
      node = order < 0 ? node.left : node.right;
    }
    return null;
  }

  has(value: T): boolean {
    return this.find(value) !== null;
  }

  minNode(from: TreeNode<T> | null = this.root): TreeNode<T> | null {
    if (!from) return null;
    let node = from;
    while (node.left) node = node.left;
    return node;
  }

  maxNode(from: TreeNode<T> | null = this.root): TreeNode<T> | null {
    if (!from) return null;
    let node = from;
    while (node.right) node = node.right;
    return node;
  }

  min(): T | undefined {
    return this.minNode()?.value;
  }

  max(): T | undefined {
    return this.maxNode()?.value;
  }

  delete(value: T): boolean {
    const node = this.find(value);
    if (!node) return false;
    this.deleteNode(node);
    this.count--;
    return true;
  }

  /** Height in edges: empty is -1, a leaf is 0. */
  height(): number {
    const measure = (node: TreeNode<T> | null): number => {
      if (!node) return -1;
      const left = measure(node.left);
      const right = measure(node.right);
      return 1 + (left > right ? left : right);
    };
    return measure(this.root);
  }

  toSortedArray(): T[] {
    return inorder(this.root);
  }

  successor(value: T): T | undefined {
    const node = this.find(value);
    if (!node) return undefined;
    if (node.right) return this.minNode(node.right)?.value;
    let current: TreeNode<T> | null = node;
    let parent = current.parent;
    while (parent && current === parent.right) {
      current = parent;
      parent = parent.parent;
    }
    return parent?.value;
  }

  predecessor(value: T): T | undefined {
    const node = this.find(value);
    if (!node) return undefined;
    if (node.left) return this.maxNode(node.left)?.value;
    let current: TreeNode<T> | null = node;
    let parent = current.parent;
    while (parent && current === parent.left) {
      current = parent;
      parent = parent.parent;
    }
    return parent?.value;
  }

  /** Checks ordering, duplicate absence, and every parent pointer. */
  isValid(): boolean {
    const stack: Array<{ node: TreeNode<T>; low: T | undefined; high: T | undefined }> = this.root
      ? [{ node: this.root, low: undefined, high: undefined }]
      : [];

    while (stack.length > 0) {
      const { node, low, high } = stack.pop()!;
      if (low !== undefined && this.compare(node.value, low) <= 0) return false;
      if (high !== undefined && this.compare(node.value, high) >= 0) return false;

      if (node.left) {
        if (node.left.parent !== node) return false;
        stack.push({ node: node.left, low, high: node.value });
      }
      if (node.right) {
        if (node.right.parent !== node) return false;
        stack.push({ node: node.right, low: node.value, high });
      }
    }

    if (this.root && this.root.parent !== null) return false;
    return true;
  }

  clear(): void {
    this.root = null;
    this.count = 0;
  }

  private transplant(target: TreeNode<T>, replacement: TreeNode<T> | null): void {
    if (!target.parent) this.root = replacement;
    else if (target === target.parent.left) target.parent.left = replacement;
    else target.parent.right = replacement;
    if (replacement) replacement.parent = target.parent;
  }

  private deleteNode(node: TreeNode<T>): void {
    if (!node.left) {
      this.transplant(node, node.right);
      return;
    }
    if (!node.right) {
      this.transplant(node, node.left);
      return;
    }

    const successor = this.minNode(node.right)!;
    if (successor.parent !== node) {
      this.transplant(successor, successor.right);
      successor.right = node.right;
      successor.right.parent = successor;
    }
    this.transplant(node, successor);
    successor.left = node.left;
    successor.left.parent = successor;
  }
}
