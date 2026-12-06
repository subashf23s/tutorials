import type { Counter } from '../core/counter';

export interface DynamicArrayStats {
  grows: number;
  shrinks: number;
  copies: number;
}

/**
 * A contiguous, growable array. Capacity doubles on overflow and halves when
 * the array is at 25% load, which makes the amortized push cost O(1) while
 * keeping the memory bound within 4x of the live length.
 */
export class DynamicArray<T> {
  private data: T[];
  private count = 0;
  private cap: number;
  private readonly counter?: Counter;
  readonly stats: DynamicArrayStats = { grows: 0, shrinks: 0, copies: 0 };

  constructor(initialCapacity = 8, counter?: Counter) {
    this.cap = Math.max(1, initialCapacity);
    this.data = new Array<T>(this.cap);
    this.counter = counter;
  }

  get length(): number {
    return this.count;
  }

  get capacity(): number {
    return this.cap;
  }

  get loadFactor(): number {
    return this.count / this.cap;
  }

  get(index: number): T | undefined {
    if (index < 0 || index >= this.count) return undefined;
    return this.counter ? this.counter.read(this.data, index) : this.data[index];
  }

  set(index: number, value: T): void {
    if (index < 0 || index >= this.count) throw new RangeError(`Index ${index} out of range [0, ${this.count})`);
    if (this.counter) this.counter.write(this.data, index, value);
    else this.data[index] = value;
  }

  push(value: T): void {
    if (this.count === this.cap) this.resize(this.cap * 2, 'grow');
    if (this.counter) this.counter.write(this.data, this.count, value);
    else this.data[this.count] = value;
    this.count++;
  }

  pop(): T | undefined {
    if (this.count === 0) return undefined;
    const index = this.count - 1;
    const value = this.counter ? this.counter.read(this.data, index) : this.data[index];
    this.count--;
    this.maybeShrink();
    return value;
  }

  insert(index: number, value: T): void {
    if (index < 0 || index > this.count) throw new RangeError(`Index ${index} out of range [0, ${this.count}]`);
    if (this.count === this.cap) this.resize(this.cap * 2, 'grow');
    for (let i = this.count; i > index; i--) {
      const previous = this.counter ? this.counter.read(this.data, i - 1) : this.data[i - 1]!;
      if (this.counter) this.counter.write(this.data, i, previous);
      else this.data[i] = previous;
    }
    if (this.counter) this.counter.write(this.data, index, value);
    else this.data[index] = value;
    this.count++;
  }

  remove(index: number): T | undefined {
    if (index < 0 || index >= this.count) return undefined;
    const removed = this.counter ? this.counter.read(this.data, index) : this.data[index];
    for (let i = index; i < this.count - 1; i++) {
      const next = this.counter ? this.counter.read(this.data, i + 1) : this.data[i + 1]!;
      if (this.counter) this.counter.write(this.data, i, next);
      else this.data[i] = next;
    }
    this.count--;
    this.maybeShrink();
    return removed;
  }

  indexOf(value: T): number {
    for (let i = 0; i < this.count; i++) {
      const current = this.counter ? this.counter.read(this.data, i) : this.data[i]!;
      if (Object.is(current, value)) return i;
    }
    return -1;
  }

  toArray(): T[] {
    const output: T[] = [];
    for (let i = 0; i < this.count; i++) {
      output.push(this.counter ? this.counter.read(this.data, i) : this.data[i]!);
    }
    return output;
  }

  private maybeShrink(): void {
    if (this.cap > 8 && this.count <= this.cap / 4) {
      this.resize(this.cap / 2, 'shrink');
    }
  }

  private resize(nextCapacity: number, reason: 'grow' | 'shrink'): void {
    const next = new Array<T>(nextCapacity);
    for (let i = 0; i < this.count; i++) {
      const value = this.counter ? this.counter.read(this.data, i) : this.data[i]!;
      if (this.counter) this.counter.write(next, i, value);
      else next[i] = value;
    }
    this.stats.copies += this.count;
    if (reason === 'grow') this.stats.grows++;
    else this.stats.shrinks++;
    this.data = next;
    this.cap = nextCapacity;
  }
}
