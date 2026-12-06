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
