import { NotImplementedError } from '../src/core/errors';

/** Chapter 03 exercise: encoding, builders, and ropes. */
export function encodeUtf8(_text: string): Uint8Array {
  throw new NotImplementedError('ch03 encodeUtf8');
}

export function decodeUtf8(_bytes: Uint8Array): string {
  throw new NotImplementedError('ch03 decodeUtf8');
}

export function concatCost(_parts: readonly string[]): { value: string; copied: number } {
  throw new NotImplementedError('ch03 concatCost');
}

export class StringBuilder {
  append(_part: string): this {
    throw new NotImplementedError('ch03 StringBuilder.append');
  }

  toString(): string {
    throw new NotImplementedError('ch03 StringBuilder.toString');
  }

  get length(): number {
    throw new NotImplementedError('ch03 StringBuilder.length');
  }

  get copyCount(): number {
    throw new NotImplementedError('ch03 StringBuilder.copyCount');
  }

  get partCount(): number {
    throw new NotImplementedError('ch03 StringBuilder.partCount');
  }
}

export class Rope {
  static fromString(_text: string, _chunkSize = 8): Rope {
    throw new NotImplementedError('ch03 Rope.fromString');
  }

  static concat(_left: Rope, _right: Rope): Rope {
    throw new NotImplementedError('ch03 Rope.concat');
  }

  get length(): number {
    throw new NotImplementedError('ch03 Rope.length');
  }

  charAt(_index: number): string | undefined {
    throw new NotImplementedError('ch03 Rope.charAt');
  }

  split(_index: number): [Rope, Rope] {
    throw new NotImplementedError('ch03 Rope.split');
  }

  toString(): string {
    throw new NotImplementedError('ch03 Rope.toString');
  }
}
