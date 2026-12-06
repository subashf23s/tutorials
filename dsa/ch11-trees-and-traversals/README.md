# 11 · Trees & traversals

> A tree is not a list with two next pointers. It is a recursive shape, and every traversal is a different order in which that recursion unwinds.

Linked lists gave us one child per node. Trees give us two, and with two children come new questions: in what order do we visit, how deep does the recursion go, and what does "sorted" mean when the structure is not an array? This chapter answers those questions for binary trees and then specializes to the binary search tree, where an ordering invariant turns search into a walk down one root-to-leaf path.

The traversals matter beyond this chapter. Preorder is how you copy a tree, inorder is how you read a BST in sorted order, postorder is how you free or evaluate a tree, and level order is breadth-first search on a tree. The same four patterns reappear for graphs.

## Why this chapter

- **Recursion and iteration are equivalent.** Every traversal has a call-stack version and an explicit-stack version. Seeing both makes the stack frame concrete.
- **The BST invariant is a range, not a local comparison.** `left < node < right` at every node is not enough; the whole subtree must fit inside the ancestor bounds.
- **Deletion has three cases.** Leaf, one child, two children. The two-child case uses the successor and is the one that breaks naive implementations.
- **Height is not size.** A BST can be a path, so search is O(n) in the worst case. This is the motivation for Chapter 12.

You should leave this chapter able to:

- implement preorder, inorder, postorder, and level order both recursively and iteratively;
- state and check the BST ordering invariant with range bounds;
- insert, search, find min/max, and delete from a BST with parent pointers;
- find a successor and predecessor without a parent field being required;
- explain why a plain BST has O(h), not O(log n), operations.

## Binary trees

A binary tree node has a value, a left child, and a right child. Some implementations add a parent pointer; this chapter's does, because deletion and successor queries are cleaner with one.

```ts
class TreeNode<T> {
  left: TreeNode<T> | null = null;
  right: TreeNode<T> | null = null;
  parent: TreeNode<T> | null = null;
  constructor(public value: T) {}
}
```

A tree is **full** if every node has zero or two children, **complete** if every level except possibly the last is full and the last is filled left to right, and **perfect** if all leaves are at the same depth. These shapes matter for heaps and for array-backed trees.

`buildTree` in this chapter takes a level-order array with `null` marking a missing child. That is the same encoding used by LeetCode-style problems and by the demos: index `i` has children at `2i+1` and `2i+2` only when the array is complete, but the builder follows the queue of actual nodes, so sparse trees work too.

## The four traversals

| Order | Visit | Typical use |
| --- | --- | --- |
| Preorder | node, left, right | copy, serialize, prefix expression |
| Inorder | left, node, right | BST sorted order |
| Postorder | left, right, node | free, evaluate, postfix expression |
| Level order | by depth, left to right | BFS, width, shortest unweighted path |

Recursive inorder is three lines:

```ts
function inorder(node: TreeNode<T> | null): T[] {
  const output: T[] = [];
  const visit = (n: TreeNode<T> | null): void => {
    if (!n) return;
    visit(n.left);
    output.push(n.value);
    visit(n.right);
  };
  visit(node);
  return output;
}
```

The iterative inorder is the one worth memorizing. Push the left spine, pop and visit, then move to the right child:

```ts
while (node || stack.length > 0) {
  while (node) { stack.push(node); node = node.left; }
  node = stack.pop()!;
  output.push(node.value);
  node = node.right;
}
```

The stack holds exactly the ancestors whose left subtree is still being processed. Its maximum size is the height, so iterative traversals use O(h) extra space, not O(n).

Iterative postorder can be done with two stacks or by visiting root-right-left and reversing the result. The reverse trick is shorter but allocates the output; the two-stack version makes the order explicit.

Level order uses a queue, not a stack. A `head` index avoids `shift()` and keeps the traversal O(n).

## Binary search trees

A BST adds one invariant:

> For every node, all values in its left subtree are smaller, and all values in its right subtree are larger.

Duplicates are usually rejected or handled with a count. This implementation rejects them: `insert` returns `false` if the value is already present.

The invariant is a **range** constraint. A common bug is checking only `node.left.value < node.value` and `node.value < node.right.value`; that accepts a tree where a deep left descendant is larger than an ancestor. The correct check carries `low` and `high` bounds down the recursion:

```ts
const check = (node, low, high) => {
  if (!node) return true;
  if (low !== undefined && compare(node.value, low) <= 0) return false;
  if (high !== undefined && compare(node.value, high) >= 0) return false;
  return check(node.left, low, node.value) && check(node.right, node.value, high);
};
```

`isValid()` in this chapter also checks every parent pointer. Ordering alone does not catch a stale `parent` link, and stale links turn deletion into memory corruption in languages without a collector.

## Search, successor, and deletion

Search walks one path: compare, go left or right, stop at null. The cost is O(h) where `h` is the height. For a balanced tree, `h = O(log n)`; for a path built by sorted inserts, `h = n - 1`.

The successor of a node is:

- the minimum of its right subtree, if it has a right child;
- otherwise the first ancestor for which the node is in the left subtree.

The parent pointer makes the second case a short walk. The predecessor is symmetric.

Deletion has three cases:

1. **Leaf** — replace the node with null.
2. **One child** — replace the node with that child and fix its parent.
3. **Two children** — replace the node's value with its successor's value, then delete the successor from the right subtree. The successor has no left child, so its deletion is case 1 or 2.

`transplant` centralizes the parent fix:

```ts
private transplant(target: TreeNode<T>, replacement: TreeNode<T> | null): void {
  if (!target.parent) this.root = replacement;
  else if (target === target.parent.left) target.parent.left = replacement;
  else target.parent.right = replacement;
  if (replacement) replacement.parent = target.parent;
}
```

Forgetting the last line leaves the replacement's parent pointing at the removed node. That is the classic deletion bug, and it is why the suite checks `isValid()` after every random operation.

## A note on shape

A BST's cost is entirely about height. Inserting sorted keys `1, 2, 3, ...` produces a right spine:

```
1
 \
  2
   \
    3
     ...
```

Search is then a linked-list scan. Random insertion gives expected height O(log n), but an adversary can choose the order. Chapter 12 fixes this with rotations: AVL stores heights, red-black stores colors, and a treap stores random priorities. All three keep the BST invariant and add a balance invariant.

## Invariants

- **Tree structure:** every node has at most one parent; following parent pointers from any node reaches the root; no cycles.
- **Traversal:** each traversal visits every node exactly once, and the recursive and iterative versions produce the same sequence.
- **BST ordering:** every node's value lies strictly between the bounds inherited from its ancestors.
- **Parent links:** for every child, `child.parent === node`; the root's parent is null.
- **Size:** `size` equals the number of nodes reachable from the root, and each insert/delete changes it by exactly one.
- **Deletion:** the remaining tree is a valid BST and contains exactly the original values minus the deleted one.

## Complexity

For `n` nodes and height `h`:

| Operation | Time | Space |
| --- | --- | --- |
| Preorder / inorder / postorder | O(n) | O(h) stack |
| Level order | O(n) | O(width) queue |
| BST search / insert / delete | O(h) | O(1) iterative |
| BST min / max | O(h) | O(1) |
| Successor / predecessor | O(h) | O(1) |
| Recursive height | O(n) | O(h) |

For a balanced BST, `h = O(log n)`. For a path, `h = n - 1` and every operation degrades to O(n). The chapter's demo lets you insert sequential keys and watch the height grow.

## Exercises

Open `exercises/ch11.ts`.

1. **`buildTree`** — level-order array with `null` gaps, parent pointers set.
2. **Four recursive traversals** — `preorder`, `inorder`, `postorder`, `levelOrder`.
3. **Four iterative traversals** — `preorderIterative`, `inorderIterative`, `postorderIterative`, `levelOrderIterative`.
4. **`BinarySearchTree`** — insert with duplicate rejection, `has`, `min`, `max`, `height`, `toSortedArray`, `successor`, `predecessor`, `delete`, `isValid`, `clear`.
5. **Deletion** — handle leaf, one child, two children, and root; keep parent pointers consistent.

```bash
npm run test:exercises -- ch11
```

The suite checks all four orders on a known tree, recursive/iterative agreement on random shapes, successor/predecessor against a sorted array, every deletion case, random insert/delete against a sorted model with `isValid()` after each step, and detection of a deliberately broken ordering invariant.

### Self-check

- Why does inorder of a BST produce sorted output, and what does preorder produce?
- What is the maximum stack depth of recursive inorder? Of iterative inorder?
- Give a tree that satisfies every local `left < node < right` comparison but violates the BST invariant globally.
- In two-child deletion, why is the successor guaranteed to have no left child?
- What breaks if `transplant` forgets to set `replacement.parent`?
- A BST built from sorted input has height `n - 1`. Which operation in Chapter 12 prevents that?

## Further reading

- Cormen et al., *Introduction to Algorithms*, Chapter 12 — binary search trees, traversal, insertion, and deletion.
- Sedgewick & Wayne, *Algorithms*, Chapter 3.2 — BSTs and ordered operations.
- Chapter 12 adds AVL, red-black, and treap balancing on top of this BST.
- Chapter 13 reuses the array-backed tree shape for binary heaps.
