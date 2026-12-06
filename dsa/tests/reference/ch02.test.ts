import type { Counter } from '../../src/core/counter';
import { DynamicArray } from '../../src/structures/dynamic-array';
import { simulateTraversal } from '../../src/systems/cache-sim';
import { runCh02, type Ch02Module } from '../suites/ch02';

const impl: Ch02Module = {
  createDynamicArray: <T,>(initialCapacity = 8, counter?: Counter) => new DynamicArray<T>(initialCapacity, counter),
  simulateTraversal,
};

runCh02('reference', impl);
