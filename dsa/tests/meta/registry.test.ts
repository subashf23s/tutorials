import { describe, expect, it } from 'vitest';
import { chapters, liveChapters, neighbours, partTitles, totalChapters, totalParts } from '../../src/course';

describe('course registry', () => {
  it('has 42 chapters numbered 01–42 with stable ids', () => {
    expect(totalChapters).toBe(42);
    expect(chapters).toHaveLength(42);

    const numbers = chapters.map((chapter) => chapter.number);
    expect(numbers).toEqual(Array.from({ length: 42 }, (_value, index) => String(index + 1).padStart(2, '0')));

    const ids = new Set(chapters.map((chapter) => chapter.id));
    expect(ids.size).toBe(42);

    for (const chapter of chapters) {
      expect(chapter.id).toMatch(/^ch\d{2}-[a-z0-9-]+$/);
      expect(chapter.id.startsWith(`ch${chapter.number}-`)).toBe(true);
      expect(chapter.title.length).toBeGreaterThan(0);
      expect(chapter.summary.length).toBeGreaterThan(20);
    }
  });

  it('groups the curriculum into seven parts of six chapters', () => {
    expect(totalParts).toBe(7);
    expect(Object.keys(partTitles).map(Number)).toEqual([1, 2, 3, 4, 5, 6, 7]);

    for (let part = 1; part <= 7; part++) {
      const inPart = chapters.filter((chapter) => chapter.part === part);
      expect(inPart, `part ${part}`).toHaveLength(6);
      expect(inPart.every((chapter) => chapter.partTitle === partTitles[part])).toBe(true);
    }
  });

  it('marks 01–12 live and leaves 13–42 planned, in order', () => {
    expect(liveChapters.map((chapter) => chapter.number)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']);

    for (const chapter of chapters) {
      const expected = Number(chapter.number) <= 12 ? 'live' : 'planned';
      expect(chapter.status, chapter.id).toBe(expected);
    }

    expect(chapters.slice(0, 24).every((chapter) => chapter.track === 'spine')).toBe(true);
    expect(chapters.slice(24).every((chapter) => chapter.track === 'elective')).toBe(true);
  });

  it('returns live neighbours and no links across the planned boundary', () => {
    const first = neighbours(chapters[0]!.id);
    expect(first.previous).toBeUndefined();
    expect(first.next?.number).toBe('02');

    const last = neighbours(chapters[11]!.id);
    expect(last.previous?.number).toBe('11');
    expect(last.next).toBeUndefined();

    expect(neighbours('ch13-heaps-and-priority-queues')).toEqual({});
  });
});
