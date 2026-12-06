// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

describe('course map', () => {
  it('renders every chapter, links only live ones, and filters by family', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    await import('../../map');

    const cards = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
    expect(cards).toHaveLength(42);

    const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map((anchor) => anchor.getAttribute('href') ?? '');
    expect(links.some((href) => href.includes('ch01-complexity-and-cost-models'))).toBe(true);
    expect(links.some((href) => href.includes('ch06-sorting-basics'))).toBe(true);
    expect(links.some((href) => href.includes('ch12-balanced-trees'))).toBe(true);
    expect(links.some((href) => /ch(1[3-9]|[2-3]\d|4[0-2])-/.test(href))).toBe(false);

    for (const card of cards) {
      const number = Number(card.dataset.chapter!.slice(2, 4));
      const box = card.querySelector<HTMLInputElement>('input[type="checkbox"]');
      expect(box, card.dataset.chapter).not.toBeNull();
      // Planned chapters cannot be marked complete.
      expect(box!.disabled).toBe(number > 12);
    }

    const systems = [...document.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Systems');
    expect(systems).toBeDefined();
    systems!.click();

    const filtered = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
    expect(filtered).toHaveLength(6);
    expect(filtered.every((card) => Number(card.dataset.chapter!.slice(2, 4)) >= 37)).toBe(true);
    expect(document.body.textContent).toContain('Part 7');
  });
});
