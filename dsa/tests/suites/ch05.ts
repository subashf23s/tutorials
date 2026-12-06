import { describe, expect, it } from 'vitest';
import { Counter } from '../../src/core/counter';

export interface HashMapLike<K, V> {
  readonly size: number;
  readonly capacity: number;
  readonly loadFactor: number;
  readonly stats: { resizes: number; collisions: number };
  get(key: K): V | undefined;
  has(key: K): boolean;
  set(key: K, value: V): void;
  delete(key: K): boolean;
  keys(): K[];
  values(): V[];
  entries(): Array<[K, V]>;
  clear(): void;
}

export interface Ch05Module {
  createHashMap<K, V>(
    hash: (key: K) => number,
    equals?: (a: K, b: K) => boolean,
    initialCapacity?: number,
    counter?: Counter,
  ): HashMapLike<K, V>;
  hashString(value: string): number;
  hashNumber(value: number): number;
}

export function runCh05(name: string, impl: Ch05Module): void {
  describe(`${name} · 05 hashing`, () => {
    it('stores, overwrites, and deletes by key', () => {
      const map = impl.createHashMap<string, number>(impl.hashString);
      map.set('a', 1);
      map.set('b', 2);
      expect(map.size).toBe(2);
      expect(map.get('a')).toBe(1);
      expect(map.has('b')).toBe(true);
      map.set('a', 10);
      expect(map.size).toBe(2);
      expect(map.get('a')).toBe(10);
      expect(map.delete('a')).toBe(true);
      expect(map.delete('a')).toBe(false);
      expect(map.size).toBe(1);
      expect(map.get('a')).toBeUndefined();
    });

    it('behaves like a native Map over deterministic keys', () => {
      const map = impl.createHashMap<string, number>(impl.hashString);
      const reference = new Map<string, number>();
      for (let index = 0; index < 200; index++) {
        const key = `key-${index}`;
        map.set(key, index);
        reference.set(key, index);
      }
      expect(map.size).toBe(reference.size);
      for (let index = 0; index < 200; index += 7) {
        const key = `key-${index}`;
        expect(map.get(key)).toBe(reference.get(key));
      }
      for (let index = 0; index < 200; index += 11) {
        const key = `key-${index}`;
        expect(map.delete(key)).toBe(reference.delete(key));
      }
      expect(map.size).toBe(reference.size);
      for (let index = 0; index < 200; index++) {
        expect(map.get(`key-${index}`)).toBe(reference.get(`key-${index}`));
      }
    });

    it('grows before the load factor runs away', () => {
      const map = impl.createHashMap<string, number>(impl.hashString, undefined, 8);
      for (let index = 0; index < 100; index++) map.set(`k${index}`, index);
      expect(map.size).toBe(100);
      expect(map.capacity).toBeGreaterThanOrEqual(100);
      expect(map.loadFactor).toBeLessThanOrEqual(0.75);
      expect(map.stats.resizes).toBeGreaterThanOrEqual(3);
    });

    it('stays correct when every key collides', () => {
      const map = impl.createHashMap<string, number>(() => 0, undefined, 8);
      for (let index = 0; index < 25; index++) map.set(`k${index}`, index);
      for (let index = 0; index < 25; index++) expect(map.get(`k${index}`)).toBe(index);
      expect(map.size).toBe(25);
      expect(map.stats.collisions).toBeGreaterThanOrEqual(24);
    });

    it('counts probes with the operation counter', () => {
      const counter = new Counter();
      const map = impl.createHashMap<string, number>(impl.hashString, undefined, 8, counter);
      for (let index = 0; index < 20; index++) map.set(`k${index}`, index);
      for (let index = 0; index < 20; index++) map.get(`k${index}`);
      expect(counter.probes).toBeGreaterThan(0);
      expect(counter.writes).toBeGreaterThan(0);
    });

    it('exposes keys, values, entries, and clear', () => {
      const map = impl.createHashMap<string, number>(impl.hashString);
      map.set('a', 1);
      map.set('b', 2);
      map.set('c', 3);
      expect(map.keys().sort()).toEqual(['a', 'b', 'c']);
      expect(map.values().sort()).toEqual([1, 2, 3]);
      expect(map.entries().sort((left, right) => left[0].localeCompare(right[0]))).toEqual([
        ['a', 1],
        ['b', 2],
        ['c', 3],
      ]);
      map.clear();
      expect(map.size).toBe(0);
      expect(map.keys()).toEqual([]);
    });

    it('distinguishes a stored undefined from a missing key', () => {
      const map = impl.createHashMap<string, number | undefined>(impl.hashString);
      map.set('x', undefined);
      expect(map.has('x')).toBe(true);
      expect(map.get('x')).toBeUndefined();
      expect(map.has('missing')).toBe(false);
    });

    it('has deterministic 32-bit hashes', () => {
      expect(impl.hashString('hello')).toBe(impl.hashString('hello'));
      expect(impl.hashString('a')).not.toBe(impl.hashString('b'));
      expect(impl.hashString('')).toBeGreaterThanOrEqual(0);
      expect(impl.hashString('anything')).toBeLessThanOrEqual(0xffffffff);
      expect(impl.hashNumber(42)).toBe(impl.hashNumber(42));
      expect(impl.hashNumber(42)).toBeGreaterThanOrEqual(0);
      expect(impl.hashNumber(42)).toBeLessThanOrEqual(0xffffffff);
    });
  });
}
