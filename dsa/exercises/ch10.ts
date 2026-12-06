import type { Comparator } from '../src/core/comparator';
import { NotImplementedError } from '../src/core/errors';

/** Chapter 10 exercise: ring buffers, two-stack queues, min-stacks, deques. */
export class RingBuffer<T> {
  constructor(_capacity: number) {
    throw new NotImplementedError('ch10 RingBuffer');
  }

  get capacity(): number {
    throw new NotImplementedError('ch10 RingBuffer.capacity');
  }

  get size(): number {
    throw new NotImplementedError('ch10 RingBuffer.size');
  }

  get isEmpty(): boolean {
    throw new NotImplementedError('ch10 RingBuffer.isEmpty');
  }

  get isFull(): boolean {
    throw new NotImplementedError('ch10 RingBuffer.isFull');
  }

  get start(): number {
    throw new NotImplementedError('ch10 RingBuffer.start');
  }

  get end(): number {
    throw new NotImplementedError('ch10 RingBuffer.end');
  }

  push(_value: T): boolean {
    throw new NotImplementedError('ch10 RingBuffer.push');
  }

  pop(): T | undefined {
    throw new NotImplementedError('ch10 RingBuffer.pop');
  }

  peek(): T | undefined {
    throw new NotImplementedError('ch10 RingBuffer.peek');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch10 RingBuffer.toArray');
  }

  clear(): void {
    throw new NotImplementedError('ch10 RingBuffer.clear');
  }
}

export class TwoStackQueue<T> {
  constructor() {
    throw new NotImplementedError('ch10 TwoStackQueue');
  }

  get size(): number {
    throw new NotImplementedError('ch10 TwoStackQueue.size');
  }

  get isEmpty(): boolean {
    throw new NotImplementedError('ch10 TwoStackQueue.isEmpty');
  }

  get transfers(): number {
    throw new NotImplementedError('ch10 TwoStackQueue.transfers');
  }

  enqueue(_value: T): void {
    throw new NotImplementedError('ch10 TwoStackQueue.enqueue');
  }

  dequeue(): T | undefined {
    throw new NotImplementedError('ch10 TwoStackQueue.dequeue');
  }

  peek(): T | undefined {
    throw new NotImplementedError('ch10 TwoStackQueue.peek');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch10 TwoStackQueue.toArray');
  }

  clear(): void {
    throw new NotImplementedError('ch10 TwoStackQueue.clear');
  }
}

export class MinStack<T> {
  constructor(_compare: Comparator<T>) {
    throw new NotImplementedError('ch10 MinStack');
  }

  get size(): number {
    throw new NotImplementedError('ch10 MinStack.size');
  }

  get isEmpty(): boolean {
    throw new NotImplementedError('ch10 MinStack.isEmpty');
  }

  push(_value: T): void {
    throw new NotImplementedError('ch10 MinStack.push');
  }

  pop(): T | undefined {
    throw new NotImplementedError('ch10 MinStack.pop');
  }

  peek(): T | undefined {
    throw new NotImplementedError('ch10 MinStack.peek');
  }

  getMin(): T | undefined {
    throw new NotImplementedError('ch10 MinStack.getMin');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch10 MinStack.toArray');
  }
}

export function slidingWindowMax(_values: readonly number[], _k: number): number[] {
  throw new NotImplementedError('ch10 slidingWindowMax');
}

export function slidingWindowMaxQuadratic(_values: readonly number[], _k: number): number[] {
  throw new NotImplementedError('ch10 slidingWindowMaxQuadratic');
}
