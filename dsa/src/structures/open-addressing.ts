import type { EqualsFn, HashFn } from './hash';

type SlotState = 'empty' | 'used' | 'tombstone';

export interface OpenAddressingStats {
  probes: number;
  resizes: number;
}

export interface OpenSlot<K, V> {
  index: number;
  key: K | undefined;
  value: V | undefined;
  state: SlotState;
}

/**
 * Linear-probing hash map with tombstones. Kept at <= 50% load so probe
 * sequences stay short. This is the demo contrast for chaining, not the
 * exercise implementation.
 */
export class LinearProbeMap<K, V> {
  private keys: Array<K | undefined>;
  private values: Array<V | undefined>;
  private states: SlotState[];
  private count = 0;
  private used = 0;
  private cap: number;
  readonly stats: OpenAddressingStats = { probes: 0, resizes: 0 };

  constructor(
    private readonly hash: HashFn<K>,
    private readonly equals: EqualsFn<K> = Object.is,
    initialCapacity = 16,
  ) {
    this.cap = Math.max(2, initialCapacity);
    this.keys = new Array<K | undefined>(this.cap);
    this.values = new Array<V | undefined>(this.cap);
    this.states = new Array<SlotState>(this.cap).fill('empty');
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
    let index = this.indexFor(key);

    for (let step = 0; step < this.cap; step++) {
      this.stats.probes++;
      const state = this.states[index]!;
      if (state === 'empty') return undefined;
      if (state === 'used' && this.equals(this.keys[index]!, key)) {
        return this.values[index];
      }
      index = (index + 1) % this.cap;
    }

    return undefined;
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  set(key: K, value: V): void {
    if ((this.used + 1) / this.cap > 0.5) this.resize(this.cap * 2);

    let index = this.indexFor(key);
    let insertAt = -1;

    for (let step = 0; step < this.cap; step++) {
      this.stats.probes++;
      const state = this.states[index]!;

      if (state === 'empty') {
        if (insertAt === -1) insertAt = index;
        break;
      }

      if (state === 'tombstone') {
        if (insertAt === -1) insertAt = index;
      } else if (this.equals(this.keys[index]!, key)) {
        this.values[index] = value;
        return;
      }

      index = (index + 1) % this.cap;
    }

    const target = insertAt === -1 ? index : insertAt;
    if (this.states[target] !== 'used') {
      this.used++;
      this.count++;
    }
    this.states[target] = 'used';
    this.keys[target] = key;
    this.values[target] = value;
  }

  delete(key: K): boolean {
    let index = this.indexFor(key);

    for (let step = 0; step < this.cap; step++) {
      this.stats.probes++;
      const state = this.states[index]!;
      if (state === 'empty') return false;
      if (state === 'used' && this.equals(this.keys[index]!, key)) {
        this.states[index] = 'tombstone';
        this.keys[index] = undefined;
        this.values[index] = undefined;
        this.count--;
        return true;
      }
      index = (index + 1) % this.cap;
    }

    return false;
  }

  /** The slots a lookup would inspect, ending at the first empty slot. */
  probeSequence(key: K): number[] {
    const sequence: number[] = [];
    let index = this.indexFor(key);
    for (let step = 0; step < this.cap; step++) {
      sequence.push(index);
      const state = this.states[index]!;
      if (state === 'empty') break;
      if (state === 'used' && this.equals(this.keys[index]!, key)) break;
      index = (index + 1) % this.cap;
    }
    return sequence;
  }

  slots(): Array<OpenSlot<K, V>> {
    return Array.from({ length: this.cap }, (_value, index) => ({
      index,
      key: this.keys[index],
      value: this.values[index],
      state: this.states[index]!,
    }));
  }

  private indexFor(key: K): number {
    return (this.hash(key) >>> 0) % this.cap;
  }

  private resize(nextCapacity: number): void {
    const entries: Array<[K, V]> = [];
    for (let index = 0; index < this.cap; index++) {
      if (this.states[index] === 'used') entries.push([this.keys[index]!, this.values[index]!]);
    }

    this.cap = Math.max(2, nextCapacity);
    this.keys = new Array<K | undefined>(this.cap);
    this.values = new Array<V | undefined>(this.cap);
    this.states = new Array<SlotState>(this.cap).fill('empty');
    this.count = 0;
    this.used = 0;
    this.stats.resizes++;

    for (const [key, value] of entries) this.set(key, value);
  }
}
