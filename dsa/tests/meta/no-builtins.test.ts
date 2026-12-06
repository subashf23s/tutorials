import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
const taughtRoots = ['src/algorithms', 'src/structures', 'src/systems'];

const FORBIDDEN = [
  { pattern: /\.sort\s*\(/, label: 'Array.prototype.sort' },
  { pattern: /new\s+Map\b/, label: 'Map' },
  { pattern: /new\s+Set\b/, label: 'Set' },
];

function filesUnder(directory: string): string[] {
  const absolute = path.join(root, directory);
  if (!fs.existsSync(absolute)) return [];
  const output: string[] = [];
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    const relative = path.join(directory, entry.name);
    if (entry.isDirectory()) output.push(...filesUnder(relative));
    else if (entry.isFile() && entry.name.endsWith('.ts')) output.push(relative);
  }
  return output;
}

describe('from-scratch implementation rule', () => {
  it('does not use sort, Map, or Set in taught algorithms and structures', () => {
    const offenders: string[] = [];

    for (const file of taughtRoots.flatMap(filesUnder)) {
      const source = fs.readFileSync(path.join(root, file), 'utf8');
      if (source.includes('builtin-ok')) continue;

      source.split('\n').forEach((line, index) => {
        for (const rule of FORBIDDEN) {
          if (rule.pattern.test(line)) offenders.push(`${file}:${index + 1} uses ${rule.label}`);
        }
      });
    }

    expect(offenders).toEqual([]);
  });

  it('keeps demonstration-only built-ins clearly allowlisted', () => {
    const hashBaseline = fs.readFileSync(path.join(root, 'src/algorithms/searching/hash.ts'), 'utf8');
    expect(hashBaseline).toContain('builtin-ok');
    expect(hashBaseline).toContain('ReadonlyMap');
  });
});
