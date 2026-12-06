import type { Counter } from '../src/core/counter';
import { NotImplementedError } from '../src/core/errors';
import type { CacheStats } from '../src/systems/cache-sim';

export interface DynamicArrayStats {
  grows: number;
  shrinks: number;
  copies: number;
}

/** Chapter 02 exercise: contiguous storage, growth, and the cache model. */
export class DynamicArray<T> {
  constructor(_initialCapacity = 8, _counter?: Counter) {
    throw new NotImplementedError('ch02 DynamicArray');
  }

  get length(): number {
    throw new NotImplementedError('ch02 DynamicArray.length');
  }

  get capacity(): number {
    throw new NotImplementedError('ch02 DynamicArray.capacity');
  }

  get loadFactor(): number {
    throw new NotImplementedError('ch02 DynamicArray.loadFactor');
  }

  get stats(): DynamicArrayStats {
    throw new NotImplementedError('ch02 DynamicArray.stats');
  }

  get(_index: number): T | undefined {
    throw new NotImplementedError('ch02 DynamicArray.get');
  }

  set(_index: number, _value: T): void {
    throw new NotImplementedError('ch02 DynamicArray.set');
  }

  push(_value: T): void {
    throw new NotImplementedError('ch02 DynamicArray.push');
  }

  pop(): T | undefined {
    throw new NotImplementedError('ch02 DynamicArray.pop');
  }

  insert(_index: number, _value: T): void {
    throw new NotImplementedError('ch02 DynamicArray.insert');
  }

  remove(_index: number): T | undefined {
    throw new NotImplementedError('ch02 DynamicArray.remove');
  }

  indexOf(_value: T): number {
    throw new NotImplementedError('ch02 DynamicArray.indexOf');
  }

  toArray(): T[] {
    throw new NotImplementedError('ch02 DynamicArray.toArray');
  }
}

export function createDynamicArray<T>(initialCapacity = 8, counter?: Counter): DynamicArray<T> {
  return new DynamicArray<T>(initialCapacity, counter);
}

export function simulateTraversal(
  _matrix: readonly (readonly number[])[],
  _order: 'row' | 'column',
  _cacheLines?: number,
  _lineSize?: number,
): CacheStats {
  throw new NotImplementedError('ch02 simulateTraversal');
}
