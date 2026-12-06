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
});
