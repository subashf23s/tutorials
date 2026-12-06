// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

/**
 * Mount every live demo in a DOM. The type checker cannot catch a missing
 * element, a bad SVG attribute, or a null from querySelector; this can.
 *
 * No timers are started by the demos on load, so the tests finish without
 * waiting. Interactions are exercised by the chapter suites' algorithms.
 */
const DEMOS = [
  {
    name: '01 complexity',
    title: 'Complexity & cost models',
    load: () => import('../../ch01-complexity-and-cost-models/demo'),
  },
  {
    name: '02 arrays',
    title: 'Arrays & memory layout',
    load: () => import('../../ch02-arrays-and-memory-layout/demo'),
  },
  {
    name: '03 strings',
    title: 'Strings & encoding',
    load: () => import('../../ch03-strings-and-encoding/demo'),
  },
  {
    name: '04 recursion',
    title: 'Recursion & recurrences',
    load: () => import('../../ch04-recursion-and-recurrences/demo'),
  },
  {
    name: '05 hashing',
    title: 'Hashing',
    load: () => import('../../ch05-hashing/demo'),
  },
  {
    name: '06 sorting',
    title: 'Sorting basics',
    load: () => import('../../ch06-sorting-basics/demo'),
  },
  {
    name: '07 advanced sorting',
    title: 'Sorting, advanced',
    load: () => import('../../ch07-sorting-advanced/demo'),
  },
  {
    name: '08 searching',
    title: 'Searching & selection',
    load: () => import('../../ch08-searching-and-selection/demo'),
  },
  {
    name: '09 linked structures',
    title: 'Linked structures',
    load: () => import('../../ch09-linked-structures/demo'),
  },
  {
    name: '10 stacks and queues',
    title: 'Stacks, queues & deques',
    load: () => import('../../ch10-stacks-queues-deques/demo'),
  },
  {
    name: '11 trees',
    title: 'Trees & traversals',
    load: () => import('../../ch11-trees-and-traversals/demo'),
  },
  {
    name: '12 balanced trees',
    title: 'Balanced trees',
    load: () => import('../../ch12-balanced-trees/demo'),
  },
] as const;

describe('chapter demo smoke tests', () => {
  for (const demo of DEMOS) {
    it(`mounts ${demo.name}`, async () => {
      document.body.innerHTML = '<div id="app"></div>';
      document.documentElement.className = '';

      await demo.load();

      expect(document.title).toContain(demo.title);
      expect(document.querySelector('main')).not.toBeNull();
      expect(document.querySelector('#lesson')).not.toBeNull();
      expect(document.querySelector('article.lesson')?.textContent?.length).toBeGreaterThan(200);

      const buttons = [...document.querySelectorAll('button')];
      expect(buttons.length).toBeGreaterThan(0);
      expect(buttons.every((button) => button.getAttribute('type') === 'button' || button.closest('label'))).toBe(true);

      // Every chapter mounts a workbench stage.
      expect(document.querySelector('section[aria-label="Chapter demo"]')).not.toBeNull();
    });
  }
});
