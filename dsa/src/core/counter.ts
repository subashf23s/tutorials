import type { Comparator } from './comparator';

/** A deterministic snapshot of the work an algorithm performed. */
export interface Counts {
  comparisons: number;
  swaps: number;
  reads: number;
  writes: number;
  probes: number;
}

/**
 * Counts the operations a cost model cares about. Nothing here measures time;
 * tests assert on these numbers, which makes complexity claims reproducible.
 */
export class Counter {
  comparisons = 0;
  swaps = 0;
  reads = 0;
  writes = 0;
  probes = 0;

  reset(): void {
    this.comparisons = 0;
    this.swaps = 0;
    this.reads = 0;
    this.writes = 0;
    this.probes = 0;
  }

  /** Wrap a comparator so every call is counted. */
  comparator<T>(base: Comparator<T>): Comparator<T> {
    return (a, b) => {
      this.comparisons++;
      return base(a, b);
    };
  }

  read<T>(items: readonly T[], index: number): T {
    this.reads++;
    return items[index]!;
  }

  write<T>(items: T[], index: number, value: T): void {
    this.writes++;
    items[index] = value;
  }

  swap<T>(items: T[], i: number, j: number): void {
    if (i === j) return;
    const a = this.read(items, i);
    const b = this.read(items, j);
    this.write(items, i, b);
    this.write(items, j, a);
    this.swaps++;
  }

  /** A hash-table bucket or open-addressing slot was inspected. */
  probe(): void {
    this.probes++;
  }

  get total(): number {
    return this.comparisons + this.swaps + this.reads + this.writes + this.probes;
  }

  snapshot(): Counts {
    return {
      comparisons: this.comparisons,
      swaps: this.swaps,
      reads: this.reads,
      writes: this.writes,
      probes: this.probes,
    };
  }
}
