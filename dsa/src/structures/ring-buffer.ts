import type { Comparator } from '../core/comparator';

/**
 * Fixed-capacity ring buffer. `push` reports false instead of overwriting: an
 * overwrite policy is a different data structure, and silently losing data is
 * the kind of bug a return value prevents.
 */
export class RingBuffer<T> {
  private readonly data: Array<T | undefined>;
  private head = 0;
  private count = 0;

  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError(`ring capacity must be a positive integer, got ${capacity}`);
    }
    this.data = new Array<T | undefined>(capacity).fill(undefined);
  }

  get size(): number {
    return this.count;
  }

  get isEmpty(): boolean {
    return this.count === 0;
  }

  get isFull(): boolean {
    return this.count === this.capacity;
  }

  /** Physical index of the oldest element. */
  get start(): number {
    return this.head;
  }

  /** Physical index one past the newest element. */
  get end(): number {
    return (this.head + this.count) % this.capacity;
  }

  push(value: T): boolean {
    if (this.isFull) return false;
    this.data[this.end] = value;
    this.count++;
    return true;
  }

  pop(): T | undefined {
    if (this.isEmpty) return undefined;
    const value = this.data[this.head];
    this.data[this.head] = undefined;
    this.head = (this.head + 1) % this.capacity;
    this.count--;
    return value;
  }

  peek(): T | undefined {
    return this.isEmpty ? undefined : this.data[this.head];
  }

  /** Oldest to newest. */
  toArray(): T[] {
    return Array.from({ length: this.count }, (_value, index) => this.data[(this.head + index) % this.capacity]!);
  }

  clear(): void {
    this.data.fill(undefined);
    this.head = 0;
    this.count = 0;
  }
}

/**
 * Queue from two stacks. Each element moves at most once from the inbox to the
 * outbox, so the amortized cost per dequeue is O(1) even though one dequeue can
 * be O(n).
 */
export class TwoStackQueue<T> {
  private inbox: T[] = [];
  private outbox: T[] = [];
  private moved = 0;

  get size(): number {
    return this.inbox.length + this.outbox.length;
  }

  get isEmpty(): boolean {
    return this.size === 0;
  }

  /** Total elements transferred between stacks, for the amortized argument. */
  get transfers(): number {
    return this.moved;
  }

  enqueue(value: T): void {
    this.inbox.push(value);
  }

  dequeue(): T | undefined {
    if (this.outbox.length === 0) {
      while (this.inbox.length > 0) {
        this.outbox.push(this.inbox.pop()!);
        this.moved++;
      }
    }
    return this.outbox.pop();
  }

  peek(): T | undefined {
    if (this.outbox.length === 0) {
      while (this.inbox.length > 0) {
        this.outbox.push(this.inbox.pop()!);
        this.moved++;
      }
    }
    return this.outbox[this.outbox.length - 1];
  }

  /** Front to back. */
  toArray(): T[] {
    const front = this.outbox.slice().reverse();
    return front.concat(this.inbox);
  }

  clear(): void {
    this.inbox = [];
    this.outbox = [];
    this.moved = 0;
  }
}

/**
 * Stack that also reports the minimum in O(1). The second stack stores the
 * minimum so far, including duplicates, so popping one copy restores the
 * previous minimum rather than losing it.
 */
export class MinStack<T> {
  private values: T[] = [];
  private mins: T[] = [];

  constructor(private readonly compare: Comparator<T>) {}

  get size(): number {
    return this.values.length;
  }

  get isEmpty(): boolean {
    return this.values.length === 0;
  }

  push(value: T): void {
    this.values.push(value);
    if (this.mins.length === 0 || this.compare(value, this.mins[this.mins.length - 1]!) <= 0) {
      this.mins.push(value);
    }
  }

  pop(): T | undefined {
    if (this.values.length === 0) return undefined;
    const value = this.values.pop()!;
    if (this.compare(value, this.mins[this.mins.length - 1]!) === 0) this.mins.pop();
    return value;
  }

  peek(): T | undefined {
    return this.values[this.values.length - 1];
  }

  getMin(): T | undefined {
    return this.mins[this.mins.length - 1];
  }

  toArray(): T[] {
    return [...this.values];
  }
}

/**
 * Maximum of every window of size k, using a monotonic deque of indices.
 * Each index enters and leaves once, so the whole scan is O(n).
 */
export function slidingWindowMax(values: readonly number[], k: number): number[] {
  if (k <= 0 || values.length === 0 || k > values.length) return [];

  const deque: number[] = [];
  let head = 0;
  const output: number[] = [];

  for (let index = 0; index < values.length; index++) {
    while (deque.length > head && values[deque[deque.length - 1]!]! <= values[index]!) {
      deque.pop();
    }
    deque.push(index);

    while (deque.length > head && deque[head]! <= index - k) head++;

    if (index >= k - 1) output.push(values[deque[head]!]!);
  }

  return output;
}

/** Brute-force window maxima, for tests and for the demo comparison. */
export function slidingWindowMaxQuadratic(values: readonly number[], k: number): number[] {
  if (k <= 0 || values.length === 0 || k > values.length) return [];
  const output: number[] = [];
  for (let start = 0; start + k <= values.length; start++) {
    let max = values[start]!;
    for (let index = start + 1; index < start + k; index++) {
      if (values[index]! > max) max = values[index]!;
    }
    output.push(max);
  }
  return output;
}
