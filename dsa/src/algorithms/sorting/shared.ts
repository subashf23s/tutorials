import type { Counter } from '../../core/counter';
import type { Trace } from '../../core/trace';

export interface SortOptions<T> {
  counter?: Counter;
  trace?: Trace;
}

export function swapAt<T>(items: T[], i: number, j: number, counter?: Counter): void {
  if (counter) {
    counter.swap(items, i, j);
    return;
  }
  const value = items[i]!;
  items[i] = items[j]!;
  items[j] = value;
}

export function readAt<T>(items: readonly T[], index: number, counter?: Counter): T {
  return counter ? counter.read(items, index) : items[index]!;
}

export function writeAt<T>(items: T[], index: number, value: T, counter?: Counter): void {
  if (counter) counter.write(items, index, value);
  else items[index] = value;
}
