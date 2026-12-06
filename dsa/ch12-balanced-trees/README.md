# 12 · Balanced trees

> A binary search tree is only as good as its shape. Balancing is the engineering that makes the shape a guarantee instead of a hope.

Chapter 11 ended with the uncomfortable fact that a BST built from sorted keys is a linked list. Search is O(h), and `h` can be `n - 1`. This chapter closes that gap with three structures that keep the BST invariant and add a second invariant strong enough to bound the height:

- **AVL** stores each node's height and rotates after every insert and delete;
- **red-black** stores one bit of color and maintains equal black height on every path;
- **treap** stores a random priority and maintains a heap order, so the shape is a random BST.

They are not three ways to do the same thing. They sit at different points on the trade-off between rotation count, metadata, and implementation complexity. The goal is to know which point you are choosing.

## Why this chapter

- **Height is the whole cost model.** Every ordered operation is O(h); bounding `h` to O(log n) is what makes a tree a useful index.
- **Rotations are local.** A rotation rewires three pointers and preserves inorder, which is why it can fix balance without touching the rest of the tree.
- **Different invariants, different constants.** AVL is more rigid and rotates more; red-black is looser and rotates less; a treap gets balance from randomness.
- **Invariant checking is testable.** Black height, balance factors, and heap order are all cheap to verify, which is how the suite catches subtle rotation bugs.

You should leave this chapter able to:

- implement left and right rotations and explain what each preserves;
- state the AVL and red-black invariants precisely;
- insert into an AVL tree and rebalance with the four rotation cases;
- insert into a red-black tree with recoloring and the four fix-up cases;
- insert and delete in a treap using rotations and priorities;
- compare the three on height, rotations, and implementation risk.

## Rotations

A rotation moves one node down and its child up while preserving inorder.

```
    y              x
   / \            / \
  x   C   ->     A   y
 / \                / \
A   B              B   C
```

Right rotation at `y`: `x` becomes the root of the subtree, `y` becomes `x`'s right child, and `x`'s old right child `B` becomes `y`'s left child. Left rotation is symmetric.

```ts
function rotateRight(y: Node): Node {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  updateHeight(y);
  updateHeight(x);
  return x;
}
```

The inorder sequence `A, x, B, y, C` is unchanged. That is the invariant rotations rely on: **a rotation never changes the sorted order**, only the shape. Every balancing scheme in this chapter is a sequence of rotations plus metadata updates.

## AVL trees

AVL keeps the **balance factor** of every node in `{-1, 0, 1}`:

```
balance(node) = height(node.left) - height(node.right)
```

Height is stored per node (leaf = 1, null = 0, so tree height in edges is `root.height - 1`). After an insert or delete, walk back up and update heights; if a node's balance leaves the range, rotate.

There are four cases:

| Case | Shape | Fix |
| --- | --- | --- |
| LL | left-left heavy | right rotation |
| RR | right-right heavy | left rotation |
| LR | left child is right-heavy | left rotate child, then right rotate node |
| RL | right child is left-heavy | right rotate child, then left rotate node |

The double rotations are just the single rotation applied twice, in the order that turns the zig-zag into a line.

```ts
rebalance(node) {
  updateHeight(node);
  const balance = balanceOf(node);
  if (balance > 1) {
    if (balanceOf(node.left!) < 0) node.left = rotateLeft(node.left!);
    return rotateRight(node);
  }
  if (balance < -1) {
    if (balanceOf(node.right!) > 0) node.right = rotateRight(node.right!);
    return rotateLeft(node);
  }
  return node;
}
```

AVL deletion is the same rebalance applied along the path back to the root, and it can require O(log n) rotations in the worst case. Insert needs at most one single or double rotation. The stored height makes the balance check O(1); without it, every check would be an O(n) subtree measurement.

AVL trees are the right choice when lookups dominate and you want the tightest height bound. The cost is more rotations on delete and one integer of metadata per node.

## Red-black trees

A red-black tree stores one bit per node and enforces five properties:

1. every node is red or black;
2. the root is black;
3. every leaf (null) is black;
4. a red node has only black children;
5. every path from a node to a null leaf has the same number of black nodes.

Property 5 is the **black height**. Together with property 4, it bounds the height: the longest path is at most twice the shortest, so `h <= 2 log2(n + 1)`.

Insertion starts by coloring the new node red, which preserves black height but may create a red-red violation. The fix-up has two symmetric families:

- **Red uncle** — recolor parent and uncle black, grandparent red, and move the violation up.
- **Black uncle** — rotate to turn the zig-zag into a line, recolor, and rotate at the grandparent. This terminates the fix-up.

```ts
while (node.parent && node.parent.color === 'red') {
  const parent = node.parent;
  const grand = parent.parent!;
  const uncle = parent === grand.left ? grand.right : grand.left;
  if (uncle && uncle.color === 'red') {
    parent.color = 'black';
    uncle.color = 'black';
    grand.color = 'red';
    node = grand;
  } else {
    // rotate into a line, recolor, rotate at the grandparent
  }
}
root.color = 'black';
```

The implementation in this chapter covers insertion and invariant checking. **Deletion is deliberately omitted.** It is a longer case analysis — double-black nodes, sibling colors, and up to O(log n) fix-ups — that teaches less per line than insertion does. The lesson is not that deletion is unimportant; it is that a production red-black tree ships with it, and you should know that the omission is a scope choice, not a property of the structure.

Red-black trees are the usual choice for ordered maps in standard libraries because they do fewer rotations on insert and delete than AVL, at the cost of a slightly taller tree.

## Treaps

A treap is a BST by value and a max-heap by priority. Each node gets an independent random priority at insertion. The unique tree satisfying both orders is the same tree you get by inserting the keys in decreasing priority order, which is a random BST.

Insertion descends by value, attaches a new leaf with a random priority, then rotates it up while its priority exceeds its parent's. Deletion rotates the node down toward the side with the larger child priority until it becomes a leaf, then unlinks it.

```ts
if (node.left.priority > node.priority) return rotateRight(node);
if (node.right.priority > node.priority) return rotateLeft(node);
```

The expected height is O(log n) and the expected cost of every operation is O(log n). The guarantee is probabilistic, not worst-case: an adversarial priority sequence can still produce a path. With a good random source, the probability is negligible, and no balance metadata is stored or maintained.

The treap is the simplest balanced tree to implement correctly, which makes it a good default when you control the priorities and do not need a worst-case guarantee.

## Comparing the three

| | AVL | Red-black | Treap |
| --- | --- | --- | --- |
| Extra per node | height | color bit | priority |
| Height bound | `1.44 log2 n` | `2 log2 n` | expected `O(log n)` |
| Insert rotations | ≤ 2 | ≤ 2 | expected `O(log n)` |
| Delete rotations | `O(log n)` | ≤ 3 | expected `O(log n)` |
| Worst case | guaranteed | guaranteed | probabilistic |
| Implementation | moderate | long case analysis | short |
| Typical use | read-heavy indexes | ordered maps | randomized structures |

The practical rule: use a library. The educational rule: implement at least one, and be able to explain why the other two exist.

## Invariants

- **Rotation:** inorder is unchanged; the subtree's height metadata is recomputed bottom-up.
- **AVL:** every balance factor is in `{-1, 0, 1}`; every stored height equals `1 + max(child heights)`; BST order holds.
- **Red-black:** root black; no red node has a red child; every root-to-null path has the same black count; parent pointers are consistent.
- **Treap:** BST order by value and max-heap order by priority; priorities are independent of values.
- **All three:** `size` equals the reachable node count, `toSortedArray()` is sorted, and duplicate keys are rejected.

## Complexity

For `n` nodes:

| Operation | AVL | Red-black | Treap |
| --- | --- | --- | --- |
| Search | O(log n) | O(log n) | O(log n) expected |
| Insert | O(log n) | O(log n) | O(log n) expected |
| Delete | O(log n) | O(log n) | O(log n) expected |
| Min / max | O(log n) | O(log n) | O(log n) |
| Inorder | O(n) | O(n) | O(n) |
| Space | O(n) | O(n) | O(n) |

The logarithms hide different constants. AVL's tighter height means fewer comparisons per lookup; red-black's looser height means fewer rotations per update; a treap's expected height is close to a random BST, and its update cost is dominated by the rotations that restore heap order.

## Exercises

Open `exercises/ch12.ts`.

1. **`AVLTree`** — insert and delete with height updates, the four rotation cases, `has`, `min`, `max`, `height`, `toSortedArray`, and `isValid`.
2. **`RedBlackTree`** — insert with the red-uncle and black-uncle fix-ups, root blackening, and an `isValid` that checks ordering, red-red links, black height, and parent pointers.
3. **`Treap`** — insert with rotation up, delete with rotation down, `isValid` for both orders.
4. **Invariant checks** — make each `isValid` catch a deliberately broken tree, not just return true.

```bash
npm run test:exercises -- ch12
```

The suite inserts shuffled keys, checks the invariant and the height bound, deletes random keys from AVL and treap, verifies that all three structures agree on the same key set, and checks a treap with colliding priorities.

### Self-check

- Draw the four AVL imbalance cases and the rotations that fix each.
- Why does an AVL insert need at most two rotations, while a delete can need O(log n)?
- State the red-black properties. Which one gives the height bound?
- Why does recoloring a red uncle preserve black height? What does the fix-up do to the violation?
- In a treap, why is the shape the same as a BST built in decreasing priority order?
- When is a treap's lack of a worst-case guarantee acceptable? When is it not?
- Why is deletion omitted from the red-black implementation here, and what would a production library need to add?

## Further reading

- Adelson-Velsky & Landis, "An algorithm for the organization of information" — the original AVL paper.
- Guibas & Sedgewick, "A dichromatic framework for balanced trees" — red-black trees.
- Aragon & Seidel, "Randomized search trees" — treaps.
- Cormen et al., *Introduction to Algorithms*, Chapters 13–14 — red-black trees and augmenting data structures.
- Sedgewick & Wayne, *Algorithms*, Chapter 3.3 — balanced search trees.
- Chapter 13 moves to heaps, where the tree shape is implied by array indices rather than pointers.
