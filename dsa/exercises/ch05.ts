import type { Counter } from '../src/core/counter';
import { NotImplementedError } from '../src/core/errors';
import type { EqualsFn, HashFn } from '../src/structures/hash';

export interface HashMapStats {
  resizes: number;
  collisions: number;
}

/** Chapter 05 exercise: separate chaining, resize, and adversarial keys. */
export class HashMap<K, V> {
  constructor(
    _hash: HashFn<K>,
    _equals?: EqualsFn<K>,
    _initialCapacity?: number,
    _counter?: Counter,
  ) {
    throw new NotImplementedError('ch05 HashMap');
  }

  get size(): number {
    throw new NotImplementedError('ch05 HashMap.size');
  }

  get capacity(): number {
    throw new NotImplementedError('ch05 HashMap.capacity');
  }

  get loadFactor(): number {
    throw new NotImplementedError('ch05 HashMap.loadFactor');
  }

  get stats(): HashMapStats {
    throw new NotImplementedError('ch05 HashMap.stats');
  }

  get(_key: K): V | undefined {
    throw new NotImplementedError('ch05 HashMap.get');
  }

  has(_key: K): boolean {
    throw new NotImplementedError('ch05 HashMap.has');
  }

  set(_key: K, _value: V): void {
    throw new NotImplementedError('ch05 HashMap.set');
  }

  delete(_key: K): boolean {
    throw new NotImplementedError('ch05 HashMap.delete');
  }

  keys(): K[] {
    throw new NotImplementedError('ch05 HashMap.keys');
  }

  values(): V[] {
    throw new NotImplementedError('ch05 HashMap.values');
  }

  entries(): Array<[K, V]> {
    throw new NotImplementedError('ch05 HashMap.entries');
  }

  clear(): void {
    throw new NotImplementedError('ch05 HashMap.clear');
  }
}

export function createHashMap<K, V>(
  hash: HashFn<K>,
  equals?: EqualsFn<K>,
  initialCapacity = 8,
  counter?: Counter,
): HashMap<K, V> {
  return new HashMap<K, V>(hash, equals, initialCapacity, counter);
}

export function hashString(_value: string): number {
  throw new NotImplementedError('ch05 hashString');
}

export function hashNumber(_value: number): number {
  throw new NotImplementedError('ch05 hashNumber');
}
