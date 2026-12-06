import * as impl from '../../src/structures/avl';
import { RedBlackTree } from '../../src/structures/red-black';
import { Treap } from '../../src/structures/treap';
import { runCh12 } from '../suites/ch12';

runCh12('reference', { AVLTree: impl.AVLTree, RedBlackTree, Treap });
