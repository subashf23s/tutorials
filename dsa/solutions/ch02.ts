import type { Counter } from '../src/core/counter';
import { DynamicArray } from '../src/structures/dynamic-array';
import { simulateTraversal } from '../src/systems/cache-sim';

export { DynamicArray, simulateTraversal };

export function createDynamicArray<T>(initialCapacity = 8, counter?: Counter): DynamicArray<T> {
  return new DynamicArray<T>(initialCapacity, counter);
}
