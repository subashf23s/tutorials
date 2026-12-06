// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

function buttonByText(text: string): HTMLButtonElement {
  const button = [...document.querySelectorAll('button')].find((candidate) => candidate.textContent?.trim() === text);
  if (!button) throw new Error(`Button not found: ${text}`);
  return button;
}

describe('demo interactions', () => {
  it('re-encodes text when the input changes', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch03-strings-and-encoding/demo');

    const input = document.querySelector<HTMLInputElement>('input[aria-label="Text to encode"]');
    expect(input).not.toBeNull();
    input!.value = '🌍';
    input!.dispatchEvent(new Event('input', { bubbles: true }));

    const text = document.body.textContent ?? '';
    expect(text).toContain('U+1F30D');
    expect(text).toContain('4 bytes');
  });

  it('sets a key through the hashing controls', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch05-hashing/demo');

    const key = document.querySelector<HTMLInputElement>('input[aria-label="Key"]');
    const value = document.querySelector<HTMLInputElement>('input[aria-label="Value"]');
    expect(key).not.toBeNull();
    expect(value).not.toBeNull();

    key!.value = 'zzz';
    value!.value = '77';
    buttonByText('Set').click();

    expect(document.body.textContent).toContain('zzz');
    expect(document.body.textContent).toContain('77');
  });

  it('advances one sorting step without autoplaying', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch06-sorting-basics/demo');

    const before = document.body.textContent ?? '';
    expect(before).toContain('0 / ');

    buttonByText('Step').click();
    const after = document.body.textContent ?? '';
    expect(after).toMatch(/1 \/ \d+/);
  });

  it('switches the recursion tree to memoized mode', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch04-recursion-and-recurrences/demo');

    expect(document.body.textContent).toContain('exponential');

    buttonByText('Memoized').click();
    expect(document.body.textContent).toContain('linear · O(n) space');
  });

  it('advances the advanced-sort replay one event at a time', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch07-sorting-advanced/demo');

    expect(document.body.textContent).toContain('0 / ');
    buttonByText('Step').click();
    expect(document.body.textContent).toMatch(/1 \/ \d+/);
  });

  it('pushes onto the singly linked list and updates the note', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch09-linked-structures/demo');

    expect(document.body.textContent).toContain('Seeded a 3-node list');
    buttonByText('Push front').click();
    expect(document.body.textContent).toContain('pushFront(');
  });

  it('pushes onto the ring buffer and reports the write', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch10-stacks-queues-deques/demo');

    expect(document.body.textContent).toContain('Seeded each structure');
    buttonByText('Push').click();
    expect(document.body.textContent).toContain('push(');
  });

  it('steps through a tree traversal in order', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch11-trees-and-traversals/demo');

    buttonByText('Step').click();
    expect(document.body.textContent).toMatch(/visit 1\/\d+/);
  });

  it('inserts a value into the selected balanced tree', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../ch12-balanced-trees/demo');

    expect(document.body.textContent).toContain('Reset all three trees');
    buttonByText('Insert').click();
    expect(document.body.textContent).toContain('insert(5)');
  });
});
