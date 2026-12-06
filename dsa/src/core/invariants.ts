import type { Comparator } from './comparator';

export function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Invariant violated: ${message}`);
}

export function assertSameArray<T>(actual: readonly T[], expected: readonly T[], label = 'array'): void {
  if (actual.length !== expected.length) {
    throw new Error(`${label}: length ${actual.length} !== ${expected.length}`);
  }
  for (let i = 0; i < actual.length; i++) {
    if (!Object.is(actual[i], expected[i])) {
      throw new Error(`${label}: mismatch at ${i}: ${String(actual[i])} !== ${String(expected[i])}`);
    }
  }
}

export function assertSorted<T>(items: readonly T[], compare: Comparator<T>): void {
  for (let i = 1; i < items.length; i++) {
    if (compare(items[i - 1]!, items[i]!) > 0) {
      throw new Error(`Invariant violated: not sorted at index ${i}`);
    }
  }
}

export function assertUnique<T>(items: readonly T[]): void {
  const seen = new Set<T>();
  for (const item of items) {
    if (seen.has(item)) throw new Error(`Invariant violated: duplicate ${String(item)}`);
    seen.add(item);
  }
}
