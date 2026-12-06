import type { EqualsFn, HashFn } from './hash';
import { createHashMap, type HashMap } from './hash-map';

/* ------------------------------------------------------- singly linked */

export class SinglyNode<T> {
  constructor(
    public value: T,
    public next: SinglyNode<T> | null = null,
  ) {}
}

/**
 * Singly linked list with head and tail pointers. `pushBack` is O(1), while
 * `removeLast` is O(n) because a singly linked node has no way back.
 */
export class SinglyLinkedList<T> {
  private head: SinglyNode<T> | null = null;
  private tail: SinglyNode<T> | null = null;
  private count = 0;

  get length(): number {
    return this.count;
  }

  get first(): SinglyNode<T> | null {
    return this.head;
  }

  get last(): SinglyNode<T> | null {
    return this.tail;
  }

  pushFront(value: T): SinglyNode<T> {
    const node = new SinglyNode(value, this.head);
    this.head = node;
    if (!this.tail) this.tail = node;
    this.count++;
    return node;
  }

  pushBack(value: T): SinglyNode<T> {
    const node = new SinglyNode(value);
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
    this.count++;
    return node;
  }

  nodeAt(index: number): SinglyNode<T> | null {
    if (index < 0 || index >= this.count) return null;
    let node = this.head;
    for (let step = 0; step < index && node; step++) node = node.next;
    return node;
  }

  get(index: number): T | undefined {
    return this.nodeAt(index)?.value;
  }

  insertAt(index: number, value: T): boolean {
    if (index < 0 || index > this.count) return false;
    if (index === 0) {
      this.pushFront(value);
      return true;
    }
    if (index === this.count) {
      this.pushBack(value);
      return true;
    }
    const previous = this.nodeAt(index - 1)!;
    previous.next = new SinglyNode(value, previous.next);
    this.count++;
    return true;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.count) return undefined;
    if (index === 0) {
      const node = this.head!;
      this.head = node.next;
      if (!this.head) this.tail = null;
      node.next = null;
      this.count--;
      return node.value;
    }

    const previous = this.nodeAt(index - 1)!;
    const node = previous.next!;
    previous.next = node.next;
    if (node === this.tail) this.tail = previous;
    node.next = null;
    this.count--;
    return node.value;
  }

  removeFirst(): T | undefined {
    return this.removeAt(0);
  }

  removeLast(): T | undefined {
    return this.removeAt(this.count - 1);
  }

  indexOf(value: T, equals: EqualsFn<T> = Object.is): number {
    let node = this.head;
    let index = 0;
    while (node) {
      if (equals(node.value, value)) return index;
      node = node.next;
      index++;
    }
    return -1;
  }

  remove(value: T, equals: EqualsFn<T> = Object.is): boolean {
    const index = this.indexOf(value, equals);
    if (index < 0) return false;
    this.removeAt(index);
    return true;
  }

  toArray(): T[] {
    const output: T[] = [];
    let node = this.head;
    while (node) {
      output.push(node.value);
      node = node.next;
    }
    return output;
  }

  reverse(): void {
    let previous: SinglyNode<T> | null = null;
    let node = this.head;
    this.tail = this.head;
    while (node) {
      const next = node.next;
      node.next = previous;
      previous = node;
      node = next;
    }
    this.head = previous;
  }

  clear(): void {
    this.head = null;
    this.tail = null;
    this.count = 0;
  }
}

/* ------------------------------------------------------- doubly linked */

export class DoublyNode<T> {
  prev: DoublyNode<T> = this;
  next: DoublyNode<T> = this;

  constructor(public value: T) {}
}

/**
 * Doubly linked list built around a sentinel. The sentinel removes every
 * null check from insert and delete: the empty list is a node pointing at
 * itself, and the ends are `sentinel.next` and `sentinel.prev`.
 */
export class DoublyLinkedList<T> {
  private readonly sentinel = new DoublyNode<T>(undefined as T);
  private count = 0;

  get length(): number {
    return this.count;
  }

  get first(): DoublyNode<T> | null {
    return this.count === 0 ? null : this.sentinel.next;
  }

  get last(): DoublyNode<T> | null {
    return this.count === 0 ? null : this.sentinel.prev;
  }

  pushFront(value: T): DoublyNode<T> {
    return this.insertBetween(this.sentinel, this.sentinel.next, value);
  }

  pushBack(value: T): DoublyNode<T> {
    return this.insertBetween(this.sentinel.prev, this.sentinel, value);
  }

  nodeAt(index: number): DoublyNode<T> | null {
    if (index < 0 || index >= this.count) return null;
    let node: DoublyNode<T>;
    if (index < this.count / 2) {
      node = this.sentinel.next;
      for (let step = 0; step < index; step++) node = node.next;
    } else {
      node = this.sentinel.prev;
      for (let step = this.count - 1; step > index; step--) node = node.prev;
    }
    return node;
  }

  get(index: number): T | undefined {
    return this.nodeAt(index)?.value;
  }

  find(value: T, equals: EqualsFn<T> = Object.is): DoublyNode<T> | null {
    let node = this.sentinel.next;
    while (node !== this.sentinel) {
      if (equals(node.value, value)) return node;
      node = node.next;
    }
    return null;
  }

  /** Unlink a node in O(1) and return its value. */
  removeNode(node: DoublyNode<T>): T | undefined {
    if (node === this.sentinel || this.count === 0) return undefined;
    node.prev.next = node.next;
    node.next.prev = node.prev;
    node.prev = node;
    node.next = node;
    this.count--;
    return node.value;
  }

  remove(value: T, equals: EqualsFn<T> = Object.is): boolean {
    const node = this.find(value, equals);
    if (!node) return false;
    this.removeNode(node);
    return true;
  }

  /** Move an existing node to the front without allocating. O(1). */
  moveToFront(node: DoublyNode<T>): void {
    if (node === this.sentinel || node === this.sentinel.next && this.count === 1) return;
    node.prev.next = node.next;
    node.next.prev = node.prev;
    node.prev = this.sentinel;
    node.next = this.sentinel.next;
    this.sentinel.next.prev = node;
    this.sentinel.next = node;
  }

  toArray(): T[] {
    const output: T[] = [];
    let node = this.sentinel.next;
    while (node !== this.sentinel) {
      output.push(node.value);
      node = node.next;
    }
    return output;
  }

  toReversedArray(): T[] {
    const output: T[] = [];
    let node = this.sentinel.prev;
    while (node !== this.sentinel) {
      output.push(node.value);
      node = node.prev;
    }
    return output;
  }

  private insertBetween(previous: DoublyNode<T>, next: DoublyNode<T>, value: T): DoublyNode<T> {
    const node = new DoublyNode(value);
    node.prev = previous;
    node.next = next;
    previous.next = node;
    next.prev = node;
    this.count++;
    return node;
  }
}

/* ------------------------------------------------------------------ LRU */

export interface LRUStats {
  hits: number;
  misses: number;
  evictions: number;
}

interface Entry<K, V> {
  key: K;
  value: V;
}

/**
 * Least-recently-used cache: hash lookup to a linked-list node, plus a list
 * ordered by recency. Both operations are O(1) because the node reference
 * removes the need to search the list.
 */
export class LRUCache<K, V> {
  private readonly map: HashMap<K, DoublyNode<Entry<K, V>>>;
  private readonly list = new DoublyLinkedList<Entry<K, V>>();
  readonly stats: LRUStats = { hits: 0, misses: 0, evictions: 0 };

  constructor(
    private readonly capacity: number,
    hash: HashFn<K>,
    equals?: EqualsFn<K>,
  ) {
    if (capacity < 1) throw new RangeError('LRU capacity must be at least 1');
    this.map = createHashMap<K, DoublyNode<Entry<K, V>>>(hash, equals);
  }

  get size(): number {
    return this.list.length;
  }

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) {
      this.stats.misses++;
      return undefined;
    }
    this.stats.hits++;
    this.list.moveToFront(node);
    return node.value.value;
  }

  has(key: K): boolean {
    return this.map.has(key);
  }

  set(key: K, value: V): void {
    const existing = this.map.get(key);
    if (existing) {
      existing.value.value = value;
      this.list.moveToFront(existing);
      return;
    }

    if (this.size === this.capacity) {
      const oldest = this.list.last;
      if (oldest) {
        this.map.delete(oldest.value.key);
        this.list.removeNode(oldest);
        this.stats.evictions++;
      }
    }

    const node = this.list.pushFront({ key, value });
    this.map.set(key, node);
  }

  delete(key: K): boolean {
    const node = this.map.get(key);
    if (!node) return false;
    this.map.delete(key);
    this.list.removeNode(node);
    return true;
  }

  /** Keys from most to least recently used. */
  keys(): K[] {
    return this.list.toArray().map((entry) => entry.key);
  }

  entries(): Array<[K, V]> {
    return this.list.toArray().map((entry) => [entry.key, entry.value]);
  }

  clear(): void {
    for (const entry of this.list.toArray()) this.map.delete(entry.key);
    while (this.list.length > 0) this.list.removeNode(this.list.first!);
  }
}

/* ------------------------------------------------------------- circular */

/**
 * Josephus elimination on a circular singly linked list. The `previous`
 * pointer is maintained during the walk so each removal is O(1).
 */
export function josephusOrder(n: number, step: number): number[] {
  if (n <= 0 || step <= 0) return [];

  let first = new SinglyNode(1);
  let previous = first;
  for (let value = 2; value <= n; value++) {
    const node = new SinglyNode(value);
    previous.next = node;
    previous = node;
  }
  previous.next = first;

  const order: number[] = [];
  let before = previous;
  let current = first;

  for (let remaining = n; remaining > 0; remaining--) {
    for (let count = 1; count < step; count++) {
      before = current;
      current = current.next!;
    }
    order.push(current.value);
    before.next = current.next;
    current = current.next!;
  }

  return order;
}

export function josephusSurvivor(n: number, step: number): number {
  const order = josephusOrder(n, step);
  return order.length === 0 ? 0 : order[order.length - 1]!;
}
