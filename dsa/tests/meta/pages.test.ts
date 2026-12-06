import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { chapters, liveChapters } from '../../src/course';

const root = fileURLToPath(new URL('../..', import.meta.url));

const REQUIRED_HEADINGS = ['## Why this chapter', '## Invariants', '## Complexity', '## Exercises'];

function read(relative: string): string {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

describe('live chapter pages', () => {
  it('ships a lesson, a page, and a demo for every live chapter', () => {
    for (const chapter of liveChapters) {
      const directory = chapter.id;
      expect(fs.existsSync(path.join(root, directory)), directory).toBe(true);

      for (const file of ['README.md', 'index.html', 'demo.ts']) {
        expect(fs.existsSync(path.join(root, directory, file)), `${directory}/${file}`).toBe(true);
      }

      const demo = read(`${directory}/demo.ts`);
      expect(demo).toContain('mountChapter');
      expect(demo).toContain(`virtual:lesson/${directory}`);

      const page = read(`${directory}/index.html`);
      expect(page).toContain('src="./demo.ts"');
      expect(page).toContain('viewport');
    }
  });

  it('keeps each lesson substantial and structured', () => {
    for (const chapter of liveChapters) {
      const markdown = read(`${chapter.id}/README.md`);
      expect(markdown.length, chapter.id).toBeGreaterThan(3500);
      expect(markdown.split('\n')[0], chapter.id).toMatch(new RegExp(`^# ${chapter.number} · `));

      for (const heading of REQUIRED_HEADINGS) {
        expect(markdown, `${chapter.id} is missing ${heading}`).toContain(heading);
      }

      // Every chapter has at least one exercise and a runnable test command.
      expect(markdown).toContain('## Exercises');
      expect(markdown).toContain('npm run test:exercises');
      expect(markdown).toMatch(/```ts\n/);
    }
  });

  it('ships graded stubs and solution keys for every live chapter', () => {
    for (const chapter of liveChapters) {
      for (const relative of [
        `exercises/ch${chapter.number}.ts`,
        `solutions/ch${chapter.number}.ts`,
        `tests/reference/ch${chapter.number}.test.ts`,
        `tests/exercises/ch${chapter.number}.test.ts`,
        `tests/solutions/ch${chapter.number}.test.ts`,
        `tests/suites/ch${chapter.number}.ts`,
      ]) {
        expect(fs.existsSync(path.join(root, relative)), relative).toBe(true);
      }

      expect(read(`exercises/ch${chapter.number}.ts`)).toContain('NotImplementedError');
      expect(read(`solutions/ch${chapter.number}.ts`)).not.toContain('NotImplementedError');
    }
  });

  it('does not leave chapter directories outside the live registry', () => {
    const directories = fs
      .readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^ch\d{2}-/.test(entry.name))
      .map((entry) => entry.name);

    expect(directories.sort()).toEqual(liveChapters.map((chapter) => chapter.id).sort());
    expect(chapters.filter((chapter) => chapter.status === 'planned').every((chapter) => !directories.includes(chapter.id))).toBe(true);
  });
});
