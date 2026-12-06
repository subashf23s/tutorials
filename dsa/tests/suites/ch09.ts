import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { hashString } from '../../src/structures/hash';

export interface SinglyNodeLike {
  value: number;
}

export interface DoublyNodeLike {
  value: number;
}

export interface SinglyLike {
  readonly length: number;
  pushFront(value: number): unknown;
  pushBack(value: number): unknown;
  nodeAt(index: number): SinglyNodeLike | null;
  get(index: number): number | undefined;
  insertAt(index: number, value: number): boolean;
  removeAt(index: number): number | undefined;
  removeFirst(): number | undefined;
  removeLast(): number | undefined;
  indexOf(value: number): number;
  remove(value: number): boolean;
  toArray(): number[];
  reverse(): void;
  clear(): void;
}

export interface DoublyLike {
  readonly length: number;
  readonly first: DoublyNodeLike | null;
  readonly last: DoublyNodeLike | null;
  pushFront(value: number): DoublyNodeLike;
  pushBack(value: number): DoublyNodeLike;
  nodeAt(index: number): DoublyNodeLike | null;
  get(index: number): number | undefined;
  find(value: number): DoublyNodeLike | null;
  removeNode(node: DoublyNodeLike): number | undefined;
  remove(value: number): boolean;
  moveToFront(node: DoublyNodeLike): void;
  toArray(): number[];
  toReversedArray(): number[];
}

export interface LRULike {
  readonly size: number;
  readonly stats: { hits: number; misses: number; evictions: number };
  get(key: string): number | undefined;
  set(key: string, value: number): void;
  has(key: string): boolean;
  delete(key: string): boolean;
  keys(): string[];
  entries(): Array<[string, number]>;
  clear(): void;
}

export interface Ch09Module {
  SinglyLinkedList: new () => SinglyLike;
  DoublyLinkedList: new () => DoublyLike;
  LRUCache: new (capacity: number, hash: (key: string) => number) => LRULike;
  josephusOrder(n: number, step: number): number[];
  josephusSurvivor(n: number, step: number): number;
}

export function runCh09(name: string, impl: Ch09Module): void {
  describe(`${name} · 09 linked structures`, () => {
    it('keeps singly linked order through inserts and removals', () => {
      const list = new impl.SinglyLinkedList();
      expect(list.toArray()).toEqual([]);
      expect(list.removeFirst()).toBeUndefined();
      expect(list.removeLast()).toBeUndefined();
      expect(list.removeAt(0)).toBeUndefined();
      expect(list.get(0)).toBeUndefined();
      expect(list.insertAt(1, 9)).toBe(false);

      list.pushBack(1);
      list.pushBack(3);
      list.pushFront(0);
      expect(list.insertAt(2, 2)).toBe(true);
      expect(list.insertAt(4, 4)).toBe(true);
      expect(list.toArray()).toEqual([0, 1, 2, 3, 4]);
      expect(list.length).toBe(5);
      expect(list.nodeAt(4)?.value).toBe(4);
      expect(list.nodeAt(5)).toBeNull();

      expect(list.removeAt(2)).toBe(2);
      expect(list.removeFirst()).toBe(0);
      expect(list.removeLast()).toBe(4);
      expect(list.toArray()).toEqual([1, 3]);
      expect(list.indexOf(3)).toBe(1);
      expect(list.remove(1)).toBe(true);
      expect(list.remove(1)).toBe(false);
      expect(list.toArray()).toEqual([3]);
    });

    it('reverses a singly linked list in place', () => {
      const list = new impl.SinglyLinkedList();
      for (const value of [1, 2, 3, 4, 5]) list.pushBack(value);
      list.reverse();
      expect(list.toArray()).toEqual([5, 4, 3, 2, 1]);
      expect(list.length).toBe(5);
      list.pushBack(0);
      expect(list.toArray()).toEqual([5, 4, 3, 2, 1, 0]);
      list.clear();
      expect(list.length).toBe(0);
      expect(list.toArray()).toEqual([]);
    });

    it('keeps doubly linked links consistent in both directions', () => {
      const list = new impl.DoublyLinkedList();
      list.pushBack(2);
      list.pushBack(3);
      list.pushFront(1);
      list.pushBack(4);
      expect(list.toArray()).toEqual([1, 2, 3, 4]);
      expect(list.toReversedArray()).toEqual([4, 3, 2, 1]);
      expect(list.first?.value).toBe(1);
      expect(list.last?.value).toBe(4);
      expect(list.get(2)).toBe(3);
      expect(list.nodeAt(9)).toBeNull();

      const middle = list.find(3);
      expect(middle).not.toBeNull();
      expect(list.removeNode(middle!)).toBe(3);
      expect(list.toArray()).toEqual([1, 2, 4]);
      expect(list.remove(2)).toBe(true);
      expect(list.remove(2)).toBe(false);
      expect(list.toArray()).toEqual([1, 4]);
    });

    it('moves a doubly linked node to the front without duplicating it', () => {
      const list = new impl.DoublyLinkedList();
      for (const value of [1, 2, 3]) list.pushBack(value);

      list.moveToFront(list.last!);
      expect(list.toArray()).toEqual([3, 1, 2]);
      list.moveToFront(list.last!);
      expect(list.toArray()).toEqual([2, 3, 1]);
      list.moveToFront(list.first!);
      expect(list.toArray()).toEqual([2, 3, 1]);
      expect(list.length).toBe(3);
    });

    it('evicts the least recently used entry', () => {
      const cache = new impl.LRUCache(3, hashString);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);
      expect(cache.keys()).toEqual(['c', 'b', 'a']);

      expect(cache.get('a')).toBe(1);
      expect(cache.keys()).toEqual(['a', 'c', 'b']);

      cache.set('d', 4);
      expect(cache.keys()).toEqual(['d', 'a', 'c']);
      expect(cache.get('b')).toBeUndefined();
      expect(cache.stats).toEqual({ hits: 1, misses: 1, evictions: 1 });

      cache.set('a', 10);
      expect(cache.get('a')).toBe(10);
      expect(cache.keys()).toEqual(['a', 'd', 'c']);
      expect(cache.has('d')).toBe(true);
      expect(cache.delete('d')).toBe(true);
      expect(cache.delete('d')).toBe(false);
      expect(cache.keys()).toEqual(['a', 'c']);
      expect(cache.size).toBe(2);

      cache.set('e', 5);
      cache.clear();
      expect(cache.size).toBe(0);
      expect(cache.keys()).toEqual([]);
    });

    it('agrees with an array-based recency model under random operations', () => {
      const cache = new impl.LRUCache(3, hashString);
      const model: Array<[string, number]> = [];
      const keys = ['a', 'b', 'c', 'd', 'e'];
      const rng = createRng(909);

      for (let step = 0; step < 120; step++) {
        const key = keys[rng.int(keys.length)]!;
        if (rng.int(2) === 0) {
          const value = rng.int(100);
          cache.set(key, value);
          const at = model.findIndex((entry) => entry[0] === key);
          if (at >= 0) model.splice(at, 1);
          model.unshift([key, value]);
          if (model.length > 3) model.pop();
        } else {
          const found = model.findIndex((entry) => entry[0] === key);
          const expected = found >= 0 ? model[found]![1] : undefined;
          expect(cache.get(key)).toBe(expected);
          if (found >= 0) {
            const [entry] = model.splice(found, 1);
            model.unshift(entry!);
          }
        }
        expect(cache.keys()).toEqual(model.map((entry) => entry[0]));
        expect(cache.size).toBe(model.length);
      }
    });

    it('eliminates around a circular list in the expected order', () => {
      expect(impl.josephusOrder(7, 3)).toEqual([3, 6, 2, 7, 5, 1, 4]);
      expect(impl.josephusSurvivor(7, 3)).toBe(4);
      expect(impl.josephusOrder(1, 5)).toEqual([1]);
      expect(impl.josephusSurvivor(1, 5)).toBe(1);
      expect(impl.josephusOrder(5, 1)).toEqual([1, 2, 3, 4, 5]);
      expect(impl.josephusOrder(0, 3)).toEqual([]);
      expect(impl.josephusOrder(3, 0)).toEqual([]);
    });
  });
}
