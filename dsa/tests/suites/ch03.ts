import { describe, expect, it } from 'vitest';

export interface StringBuilderLike {
  append(part: string): StringBuilderLike;
  toString(): string;
  readonly length: number;
  readonly copyCount: number;
  readonly partCount: number;
}

export interface RopeLike {
  readonly length: number;
  charAt(index: number): string | undefined;
  split(index: number): [RopeLike, RopeLike];
  toString(): string;
}

export interface Ch03Module {
  encodeUtf8(text: string): Uint8Array;
  decodeUtf8(bytes: Uint8Array): string;
  concatCost(parts: readonly string[]): { value: string; copied: number };
  StringBuilder: new () => StringBuilderLike;
  Rope: { fromString(text: string, chunkSize?: number): RopeLike };
}

export function runCh03(name: string, impl: Ch03Module): void {
  describe(`${name} · 03 strings & encoding`, () => {
    const samples = ['', 'hello', 'héllo', '日本語', '🌍', 'a🌍b', '𝌆', 'naïve café'];

    it('round-trips UTF-8 for every code-unit width', () => {
      const encoder = new TextEncoder();
      for (const text of samples) {
        expect(impl.decodeUtf8(impl.encodeUtf8(text))).toBe(text);
        expect(impl.encodeUtf8(text)).toEqual(encoder.encode(text));
      }
    });

    it('uses the right number of bytes per character', () => {
      expect(impl.encodeUtf8('a').length).toBe(1);
      expect(impl.encodeUtf8('é').length).toBe(2);
      expect(impl.encodeUtf8('日').length).toBe(3);
      expect(impl.encodeUtf8('🌍').length).toBe(4);
    });

    it('rejects lone UTF-16 surrogates when encoding', () => {
      // A lone surrogate is not a code point, so it has no UTF-8 form.
      expect(() => impl.encodeUtf8('\ud800')).toThrow(/surrogate/i);
      expect(() => impl.encodeUtf8('a\udc00b')).toThrow(/surrogate/i);
    });

    it('rejects malformed UTF-8', () => {
      const malformed = [
        new Uint8Array([0x80]),
        new Uint8Array([0xc3]),
        new Uint8Array([0xc3, 0x28]),
        new Uint8Array([0xed, 0xa0, 0x80]),
        new Uint8Array([0xf5, 0x80, 0x80, 0x80]),
        new Uint8Array([0xc0, 0x80]),
        new Uint8Array([0xe0, 0x80, 0x80]),
        new Uint8Array([0xf0, 0x80, 0x80, 0x80]),
      ];
      for (const bytes of malformed) {
        // Do not accept NotImplementedError as a malformed-input rejection.
        expect(() => impl.decodeUtf8(bytes)).toThrow(/UTF-8|Unicode/);
      }
    });

    it('builds a string without re-copying the prefix', () => {
      const builder = new impl.StringBuilder();
      builder.append('ab').append('cd').append('ef');
      expect(builder.length).toBe(6);
      expect(builder.partCount).toBe(3);
      expect(builder.copyCount).toBe(0);
      expect(builder.toString()).toBe('abcdef');
      expect(builder.copyCount).toBe(1);
      expect(builder.toString()).toBe('abcdef');
      expect(builder.copyCount).toBe(2);
    });

    it('shows the quadratic cost of naive concatenation', () => {
      const parts = Array.from({ length: 10 }, () => 'a');
      const cost = impl.concatCost(parts);
      expect(cost.value).toBe('aaaaaaaaaa');
      expect(cost.copied).toBe(55);
      expect(impl.concatCost(['a', 'b', 'c'])).toEqual({ value: 'abc', copied: 6 });
    });

    it('indexes and splits a rope without flattening it', () => {
      const text = 'the quick brown fox';
      const rope = impl.Rope.fromString(text, 3);
      expect(rope.length).toBe(text.length);
      expect(rope.toString()).toBe(text);

      for (let index = 0; index < text.length; index++) {
        expect(rope.charAt(index)).toBe(text[index]);
      }
      expect(rope.charAt(-1)).toBeUndefined();
      expect(rope.charAt(text.length)).toBeUndefined();
    });

    it('splits at every boundary and keeps the concatenation intact', () => {
      const text = 'abcdefghij';
      const rope = impl.Rope.fromString(text, 3);
      for (let index = 0; index <= text.length; index++) {
        const [left, right] = rope.split(index);
        expect(left.toString()).toBe(text.slice(0, index));
        expect(right.toString()).toBe(text.slice(index));
        expect(left.length + right.length).toBe(text.length);
      }
    });

    it('handles an empty rope', () => {
      const rope = impl.Rope.fromString('', 3);
      expect(rope.length).toBe(0);
      expect(rope.toString()).toBe('');
      expect(rope.charAt(0)).toBeUndefined();
      const [left, right] = rope.split(0);
      expect(left.toString()).toBe('');
      expect(right.toString()).toBe('');
    });
  });
}
