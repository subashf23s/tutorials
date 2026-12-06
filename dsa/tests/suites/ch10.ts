import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { numberComparator } from '../../src/core/comparator';

export interface RingLike {
  readonly capacity: number;
  readonly size: number;
  readonly isEmpty: boolean;
  readonly isFull: boolean;
  readonly start: number;
  readonly end: number;
  push(value: number): boolean;
  pop(): number | undefined;
  peek(): number | undefined;
  toArray(): number[];
  clear(): void;
}

export interface QueueLike {
  readonly size: number;
  readonly isEmpty: boolean;
  readonly transfers: number;
  enqueue(value: number): void;
  dequeue(): number | undefined;
  peek(): number | undefined;
  toArray(): number[];
  clear(): void;
}

export interface MinStackLike {
  readonly size: number;
  readonly isEmpty: boolean;
  push(value: number): void;
  pop(): number | undefined;
  peek(): number | undefined;
  getMin(): number | undefined;
  toArray(): number[];
}

export interface Ch10Module {
  RingBuffer: new (capacity: number) => RingLike;
  TwoStackQueue: new () => QueueLike;
  MinStack: new (compare: (a: number, b: number) => number) => MinStackLike;
  slidingWindowMax(values: readonly number[], k: number): number[];
  slidingWindowMaxQuadratic(values: readonly number[], k: number): number[];
}

export function runCh10(name: string, impl: Ch10Module): void {
  describe(`${name} · 10 stacks, queues & deques`, () => {
    it('wraps around a fixed ring without losing order', () => {
      const ring = new impl.RingBuffer(4);
      expect(ring.isEmpty).toBe(true);
      expect(ring.pop()).toBeUndefined();
      expect(ring.peek()).toBeUndefined();

      expect(ring.push(1)).toBe(true);
      expect(ring.push(2)).toBe(true);
      expect(ring.push(3)).toBe(true);
      expect(ring.push(4)).toBe(true);
      expect(ring.push(5)).toBe(false);
      expect(ring.isFull).toBe(true);
      expect(ring.toArray()).toEqual([1, 2, 3, 4]);

      expect(ring.pop()).toBe(1);
      expect(ring.pop()).toBe(2);
      expect(ring.push(5)).toBe(true);
      expect(ring.push(6)).toBe(true);
      expect(ring.toArray()).toEqual([3, 4, 5, 6]);
      expect(ring.start).toBe(2);
      expect(ring.end).toBe(2);
      expect(ring.peek()).toBe(3);

      ring.clear();
      expect(ring.toArray()).toEqual([]);
      expect(ring.size).toBe(0);
    });

    it('matches an array queue under random ring operations', () => {
      const rng = createRng(1010);
      const ring = new impl.RingBuffer(5);
      const model: number[] = [];

      for (let step = 0; step < 200; step++) {
        if (rng.int(2) === 0) {
          const value = rng.int(100);
          const expected = model.length < 5;
          expect(ring.push(value)).toBe(expected);
          if (expected) model.push(value);
        } else {
          expect(ring.pop()).toBe(model.shift());
        }
        expect(ring.toArray()).toEqual(model);
        expect(ring.size).toBe(model.length);
        expect(ring.isFull).toBe(model.length === 5);
      }
    });

    it('reverses stack order exactly once per element', () => {
      const queue = new impl.TwoStackQueue();
      for (const value of [1, 2, 3]) queue.enqueue(value);
      expect(queue.peek()).toBe(1);
      expect(queue.dequeue()).toBe(1);
      queue.enqueue(4);
      expect(queue.dequeue()).toBe(2);
      expect(queue.dequeue()).toBe(3);
      expect(queue.toArray()).toEqual([4]);
      expect(queue.dequeue()).toBe(4);
      expect(queue.dequeue()).toBeUndefined();
      expect(queue.isEmpty).toBe(true);
      expect(queue.transfers).toBe(4);

      const drained = new impl.TwoStackQueue();
      for (let value = 0; value < 10; value++) drained.enqueue(value);
      for (let value = 0; value < 10; value++) expect(drained.dequeue()).toBe(value);
      expect(drained.transfers).toBe(10);
    });

    it('matches an array queue under random two-stack operations', () => {
      const rng = createRng(1111);
      const queue = new impl.TwoStackQueue();
      const model: number[] = [];
      let enqueued = 0;

      for (let step = 0; step < 200; step++) {
        if (rng.int(2) === 0) {
          const value = rng.int(100);
          queue.enqueue(value);
          model.push(value);
          enqueued++;
        } else {
          expect(queue.dequeue()).toBe(model.shift());
        }
        expect(queue.toArray()).toEqual(model);
        expect(queue.size).toBe(model.length);
      }
      expect(queue.transfers).toBeLessThanOrEqual(2 * enqueued);
    });

    it('tracks the minimum through pushes and pops, including duplicates', () => {
      const stack = new impl.MinStack(numberComparator);
      expect(stack.getMin()).toBeUndefined();
      expect(stack.pop()).toBeUndefined();

      stack.push(3);
      expect(stack.getMin()).toBe(3);
      stack.push(1);
      stack.push(2);
      stack.push(1);
      expect(stack.getMin()).toBe(1);
      expect(stack.toArray()).toEqual([3, 1, 2, 1]);

      expect(stack.pop()).toBe(1);
      expect(stack.getMin()).toBe(1);
      expect(stack.pop()).toBe(2);
      expect(stack.getMin()).toBe(1);
      expect(stack.pop()).toBe(1);
      expect(stack.getMin()).toBe(3);
      expect(stack.peek()).toBe(3);
      expect(stack.pop()).toBe(3);
      expect(stack.isEmpty).toBe(true);
    });

    it('matches a scan for the minimum under random operations', () => {
      const rng = createRng(1212);
      const stack = new impl.MinStack(numberComparator);
      const model: number[] = [];

      for (let step = 0; step < 150; step++) {
        if (rng.int(2) === 0 || model.length === 0) {
          const value = rng.int(50);
          stack.push(value);
          model.push(value);
        } else {
          expect(stack.pop()).toBe(model.pop());
        }
        const expected = model.length === 0 ? undefined : Math.min(...model);
        expect(stack.getMin()).toBe(expected);
      }
    });

    it('computes window maxima and agrees with the quadratic scan', () => {
      expect(impl.slidingWindowMax([1, 3, -1, -3, 5, 3, 6, 7], 3)).toEqual([3, 3, 5, 5, 6, 7]);
      expect(impl.slidingWindowMax([1], 1)).toEqual([1]);
      expect(impl.slidingWindowMax([4, 2, 12, 3], 4)).toEqual([12]);
      expect(impl.slidingWindowMax([1, 2], 0)).toEqual([]);
      expect(impl.slidingWindowMax([1, 2], 3)).toEqual([]);
      expect(impl.slidingWindowMax([], 1)).toEqual([]);

      const rng = createRng(1313);
      for (let trial = 0; trial < 50; trial++) {
        const size = 1 + rng.int(30);
        const values = Array.from({ length: size }, () => rng.int(41) - 20);
        const k = 1 + rng.int(size + 2);
        expect(impl.slidingWindowMax(values, k)).toEqual(impl.slidingWindowMaxQuadratic(values, k));
      }
    });
  });
}
