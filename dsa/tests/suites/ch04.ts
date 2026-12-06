import { describe, expect, it } from 'vitest';
import type { CallStats } from '../../src/algorithms/recursion';

export interface Ch04Module {
  fibonacciNaive(n: number): number;
  fibCallCount(n: number): number;
  maxStackDepth(n: number): number;
  fibonacciMemo(n: number, stats?: CallStats): number;
  fibonacciIter(n: number): number;
  recurrenceCost(a: number, b: number, n: number, work: (size: number) => number): number;
  recurrenceLevels(a: number, b: number, n: number): number;
}

export function runCh04(name: string, impl: Ch04Module): void {
  describe(`${name} · 04 recursion & recurrences`, () => {
    const fib = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765];

    it('computes Fibonacci three ways', () => {
      for (let n = 0; n < fib.length; n++) {
        expect(impl.fibonacciNaive(n)).toBe(fib[n]);
        expect(impl.fibonacciIter(n)).toBe(fib[n]);
        expect(impl.fibonacciMemo(n)).toBe(fib[n]);
      }
    });

    it('counts naive calls and stack depth', () => {
      expect(impl.fibCallCount(0)).toBe(1);
      expect(impl.fibCallCount(1)).toBe(1);
      expect(impl.fibCallCount(10)).toBe(177);
      expect(impl.fibCallCount(20)).toBe(21891);
      expect(impl.maxStackDepth(0)).toBe(0);
      expect(impl.maxStackDepth(10)).toBe(10);
    });

    it('memoization removes the exponential call count', () => {
      const stats: CallStats = { calls: 0 };
      expect(impl.fibonacciMemo(20, stats)).toBe(6765);
      expect(stats.calls).toBeLessThan(impl.fibCallCount(20));
      expect(stats.calls).toBeLessThanOrEqual(2 * 20);
      expect(stats.calls).toBeGreaterThanOrEqual(20);
    });

    it('evaluates divide-and-conquer recurrences', () => {
      expect(impl.recurrenceCost(2, 2, 8, (n) => n)).toBe(32);
      expect(impl.recurrenceCost(2, 2, 16, (n) => n)).toBe(80);
      expect(impl.recurrenceCost(2, 2, 8, () => 1)).toBe(15);
      expect(impl.recurrenceCost(1, 2, 8, (n) => n)).toBe(15);
      expect(impl.recurrenceCost(1, 2, 1, (n) => n)).toBe(1);
    });

    it('counts recurrence levels', () => {
      expect(impl.recurrenceLevels(2, 2, 8)).toBe(4);
      expect(impl.recurrenceLevels(1, 2, 8)).toBe(4);
      expect(impl.recurrenceLevels(2, 2, 1)).toBe(1);
    });
  });
}
