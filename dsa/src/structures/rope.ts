export type RopeNode =
  | { kind: 'leaf'; text: string; length: number }
  | { kind: 'branch'; left: RopeNode; right: RopeNode; length: number; weight: number };

function leaf(text: string): RopeNode {
  return { kind: 'leaf', text, length: text.length };
}

function branch(left: RopeNode, right: RopeNode): RopeNode {
  return { kind: 'branch', left, right, length: left.length + right.length, weight: left.length };
}

function buildBalanced(nodes: readonly RopeNode[], low: number, high: number): RopeNode | null {
  if (low >= high) return null;
  if (high - low === 1) return nodes[low]!;
  const mid = (low + high) >> 1;
  return branch(buildBalanced(nodes, low, mid)!, buildBalanced(nodes, mid, high)!);
}

export function buildRope(text: string, chunkSize = 8): RopeNode | null {
  if (text.length === 0) return null;
  const leaves: RopeNode[] = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    leaves.push(leaf(text.slice(i, i + chunkSize)));
  }
  return buildBalanced(leaves, 0, leaves.length);
}

export function ropeLength(node: RopeNode | null): number {
  return node?.length ?? 0;
}

export function ropeToString(node: RopeNode | null): string {
  if (!node) return '';
  if (node.kind === 'leaf') return node.text;
  return ropeToString(node.left) + ropeToString(node.right);
}

export function ropeCharAt(node: RopeNode | null, index: number): string | undefined {
  if (!node || index < 0 || index >= node.length) return undefined;
  if (node.kind === 'leaf') return node.text[index];
  if (index < node.weight) return ropeCharAt(node.left, index);
  return ropeCharAt(node.right, index - node.weight);
}

export function ropeConcat(left: RopeNode | null, right: RopeNode | null): RopeNode | null {
  if (!left) return right;
  if (!right) return left;
  return branch(left, right);
}

export function ropeSplit(node: RopeNode | null, index: number): [RopeNode | null, RopeNode | null] {
  if (!node) return [null, null];
  if (index <= 0) return [null, node];
  if (index >= node.length) return [node, null];

  if (node.kind === 'leaf') {
    return [leaf(node.text.slice(0, index)), leaf(node.text.slice(index))];
  }

  if (index < node.weight) {
    const [left, right] = ropeSplit(node.left, index);
    return [left, branch(right!, node.right)];
  }

  if (index === node.weight) return [node.left, node.right];

  const [left, right] = ropeSplit(node.right, index - node.weight);
  return [branch(node.left, left!), right];
}

export class Rope {
  private constructor(readonly root: RopeNode | null) {}

  static fromString(text: string, chunkSize = 8): Rope {
    return new Rope(buildRope(text, chunkSize));
  }

  static concat(left: Rope, right: Rope): Rope {
    return new Rope(ropeConcat(left.root, right.root));
  }

  get length(): number {
    return ropeLength(this.root);
  }

  charAt(index: number): string | undefined {
    return ropeCharAt(this.root, index);
  }

  split(index: number): [Rope, Rope] {
    const [left, right] = ropeSplit(this.root, index);
    return [new Rope(left), new Rope(right)];
  }

  toString(): string {
    return ropeToString(this.root);
  }
}
