import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { decodeUtf8, encodeUtf8 } from '../../src/algorithms/encoding';
import { binarySearch } from '../../src/algorithms/searching/binary';
import { linearSearch } from '../../src/algorithms/searching/linear';
import { bubbleSort } from '../../src/algorithms/sorting/bubble';
import { insertionSort } from '../../src/algorithms/sorting/insertion';
import { selectionSort } from '../../src/algorithms/sorting/selection';
import { numberComparator } from '../../src/core/comparator';
import { DynamicArray } from '../../src/structures/dynamic-array';
import { hashString } from '../../src/structures/hash';
import { createHashMap } from '../../src/structures/hash-map';
import { Rope } from '../../src/structures/rope';

/**
 * Property-based checks for the reference implementations. Seeds are fixed so
 * a failure is reproducible; fast-check prints the counterexample on failure.
 */
const OPTIONS = { seed: 2024, numRuns: 200 } as const;

describe('reference properties', () => {
  it('linear search agrees with indexOf, and binary search finds the value', () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { maxLength: 80 }), fc.integer(), (values, target) => {
        expect(linearSearch(values, target, numberComparator)).toBe(values.indexOf(target));

        const sorted = [...values].sort((left, right) => left - right);
        const index = binarySearch(sorted, target, numberComparator);
        if (values.includes(target)) {
          expect(index).toBeGreaterThanOrEqual(0);
          expect(sorted[index]).toBe(target);
        } else {
          expect(index).toBe(-1);
        }
      }),
      OPTIONS,
    );
  });

  it('all three quadratic sorts match native sort on arbitrary integers', () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { maxLength: 50 }), (values) => {
        const expected = [...values].sort((left, right) => left - right);
        expect(insertionSort([...values], numberComparator)).toEqual(expected);
        expect(selectionSort([...values], numberComparator)).toEqual(expected);
        expect(bubbleSort([...values], numberComparator)).toEqual(expected);
      }),
      OPTIONS,
    );
  });

  it('the chained map agrees with native Map under a random operation mix', () => {
    const operation = fc.record({
      kind: fc.constantFrom<'set' | 'delete' | 'get' | 'has'>('set', 'delete', 'get', 'has'),
      key: fc.string({ maxLength: 5 }),
      value: fc.integer(),
    });

    fc.assert(
      fc.property(fc.array(operation, { maxLength: 70 }), (operations) => {
        const map = createHashMap<string, number>(hashString);
        const reference = new Map<string, number>();

        for (const op of operations) {
          switch (op.kind) {
            case 'set':
              map.set(op.key, op.value);
              reference.set(op.key, op.value);
              break;
            case 'delete':
              expect(map.delete(op.key)).toBe(reference.delete(op.key));
              break;
            case 'get':
              expect(map.get(op.key)).toBe(reference.get(op.key));
              break;
            case 'has':
              expect(map.has(op.key)).toBe(reference.has(op.key));
              break;
          }
          expect(map.size).toBe(reference.size);
        }

        for (const [key, value] of reference) expect(map.get(key)).toBe(value);
      }),
      OPTIONS,
    );
  });

  it('UTF-8 round-trips full Unicode and matches TextEncoder', () => {
    const encoder = new TextEncoder();
    fc.assert(
      fc.property(fc.string({ unit: 'binary', maxLength: 30 }), (text) => {
        const bytes = encodeUtf8(text);
        expect(bytes).toEqual(encoder.encode(text));
        expect(decodeUtf8(bytes)).toBe(text);
      }),
      OPTIONS,
    );
  });

  it('rope length, indexing, and splitting are consistent at every boundary', () => {
    fc.assert(
      fc.property(
        fc.string({ unit: 'binary', maxLength: 30 }),
        fc.integer({ min: 1, max: 8 }),
        fc.nat(),
        (text, chunkSize, splitSeed) => {
          const rope = Rope.fromString(text, chunkSize);
          expect(rope.length).toBe(text.length);
          expect(rope.toString()).toBe(text);

          for (let index = 0; index < text.length; index++) {
            expect(rope.charAt(index)).toBe(text[index]);
          }
          expect(rope.charAt(-1)).toBeUndefined();
          expect(rope.charAt(text.length)).toBeUndefined();

          const splitAt = splitSeed % (text.length + 1);
          const [left, right] = rope.split(splitAt);
          expect(left.length).toBe(splitAt);
          expect(right.length).toBe(text.length - splitAt);
          expect(left.toString() + right.toString()).toBe(text);
        },
      ),
      OPTIONS,
    );
  });

  it('dynamic array insert and remove preserve the exact sequence', () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { maxLength: 40 }), fc.nat(), (values, position) => {
        const array = new DynamicArray<number>(2);
        for (const value of values) array.push(value);
        expect(array.toArray()).toEqual(values);

        const index = position % (array.length + 1);
        array.insert(index, 123456);
        const expected = [...values];
        expected.splice(index, 0, 123456);
        expect(array.toArray()).toEqual(expected);

        expect(array.remove(index)).toBe(123456);
        expect(array.toArray()).toEqual(values);
      }),
      OPTIONS,
    );
  });

  it('dynamic array pop returns values in reverse and never breaks capacity bounds', () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { maxLength: 60 }), (values) => {
        const array = new DynamicArray<number>(2);
        for (const value of values) array.push(value);

        for (let index = values.length - 1; index >= 0; index--) {
          expect(array.pop()).toBe(values[index]);
          expect(array.length).toBe(index);
          expect(array.capacity).toBeGreaterThanOrEqual(Math.max(1, array.length));
          expect(array.capacity).toBeLessThanOrEqual(Math.max(8, array.length * 4));
        }
        expect(array.pop()).toBeUndefined();
      }),
      OPTIONS,
    );
  });
});
