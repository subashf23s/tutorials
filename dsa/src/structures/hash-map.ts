import type { Counter } from '../core/counter';
import type { EqualsFn, HashFn } from './hash';

export interface HashMapStats {
  resizes: number;
  collisions: number;
}

export function createHashMap<K, V>(
  hash: HashFn<K>,
  equals?: EqualsFn<K>,
  initialCapacity = 8,
  counter?: Counter,
): HashMap<K, V> {
  return new HashMap(hash, equals, initialCapacity, counter);
}

/**
 * Separate-chaining hash map, built without Map/Set. Buckets are arrays of
 * [key, value] pairs. The table grows at 75% load and shrinks at 20%.
 */
export class HashMap<K, V> {
  private buckets: Array<Array<[K, V]>>;
  private count = 0;
  private cap: number;
  private readonly counter?: Counter;
  readonly stats: HashMapStats = { resizes: 0, collisions: 0 };

  constructor(
    private readonly hash: HashFn<K>,
    private readonly equals: EqualsFn<K> = Object.is,
    initialCapacity = 8,
    counter?: Counter,
  ) {
    this.cap = Math.max(1, initialCapacity);
    this.buckets = Array.from({ length: this.cap }, () => []);
    this.counter = counter;
  }

  get size(): number {
    return this.count;
  }

  get capacity(): number {
    return this.cap;
  }

  get loadFactor(): number {
    return this.count / this.cap;
  }

  get(key: K): V | undefined {
    const entry = this.find(key);
    if (entry && this.counter) this.counter.reads++;
    return entry?.[1];
  }

  has(key: K): boolean {
    return this.find(key) !== undefined;
  }

  set(key: K, value: V): void {
    const bucket = this.buckets[this.indexFor(key)]!;
    this.counter?.probe();

    for (const entry of bucket) {
      this.counter?.probe();
      if (this.equals(entry[0], key)) {
        entry[1] = value;
        if (this.counter) this.counter.writes++;
        return;
      }
    }

    if (bucket.length > 0) this.stats.collisions++;
    bucket.push([key, value]);
    this.count++;
    if (this.counter) this.counter.writes++;

    if (this.count / this.cap > 0.75) this.resize(this.cap * 2);
  }

  delete(key: K): boolean {
    const bucket = this.buckets[this.indexFor(key)]!;
    this.counter?.probe();

    for (let i = 0; i < bucket.length; i++) {
      this.counter?.probe();
      if (this.equals(bucket[i]![0], key)) {
        bucket.splice(i, 1);
        this.count--;
        if (this.counter) this.counter.writes++;
        if (this.cap > 8 && this.count / this.cap < 0.2) this.resize(this.cap / 2);
        return true;
      }
    }

    return false;
  }

  keys(): K[] {
    const output: K[] = [];
    for (const bucket of this.buckets) {
      for (const [key] of bucket) output.push(key);
    }
    return output;
  }

  values(): V[] {
    const output: V[] = [];
    for (const bucket of this.buckets) {
      for (const [, value] of bucket) output.push(value);
    }
    return output;
  }

  entries(): Array<[K, V]> {
    const output: Array<[K, V]> = [];
    for (const bucket of this.buckets) {
      for (const entry of bucket) output.push([entry[0], entry[1]]);
    }
    return output;
  }

  clear(): void {
    this.buckets = Array.from({ length: this.cap }, () => []);
    this.count = 0;
  }

  /** A read-only snapshot for the chapter 05 visualizer. */
  layout(): Array<Array<[K, V]>> {
    return this.buckets.map((bucket) => bucket.map(([key, value]): [K, V] => [key, value]));
  }

  private indexFor(key: K): number {
    return (this.hash(key) >>> 0) % this.cap;
  }

  private find(key: K): [K, V] | undefined {
    const bucket = this.buckets[this.indexFor(key)]!;
    this.counter?.probe();
    for (const entry of bucket) {
      this.counter?.probe();
      if (this.equals(entry[0], key)) return entry;
    }
    return undefined;
  }

  private insert(key: K, value: V): void {
    this.buckets[this.indexFor(key)]!.push([key, value]);
    this.count++;
  }

  private resize(nextCapacity: number): void {
    const previous = this.buckets;
    this.cap = Math.max(1, nextCapacity);
    this.buckets = Array.from({ length: this.cap }, () => []);
    this.count = 0;
    this.stats.resizes++;
    for (const bucket of previous) {
      for (const [key, value] of bucket) this.insert(key, value);
    }
  }
}
