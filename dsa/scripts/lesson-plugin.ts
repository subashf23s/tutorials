import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import type { Plugin } from 'vite';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import { createHighlighter, type Highlighter } from 'shiki';

const PREFIX = 'virtual:lesson/';
const RESOLVED = `\0${PREFIX}`;

let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: ['ts', 'js', 'json', 'bash', 'html', 'css', 'markdown', 'diff', 'text'],
  });
  return highlighterPromise;
}

/**
 * Renders each chapter README.md into the chapter page.
 *
 * One source of truth: the README is the lesson, and the page gets the same
 * words, with KaTeX math and Shiki code. No second copy of 42 lessons.
 */
type MarkdownItInstance = InstanceType<typeof MarkdownIt>;

export function lessonPlugin(root: string): Plugin {
  let md: MarkdownItInstance | undefined;

  async function getMarkdown(): Promise<MarkdownItInstance> {
    if (md) return md;
    const highlighter = await getHighlighter();
    const instance = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
    });

    instance.use(texmath as never, {
      engine: katex,
      delimiters: 'dollars',
      katexOptions: { throwOnError: false },
    });

    instance.renderer.rules.fence = (tokens, idx) => {
      const token = tokens[idx]!;
      const info = token.info.trim();
      const lang = info.split(/\s+/)[0] ?? 'text';
      if (!lang || lang === 'text') {
        return `<pre class="code-plain"><code>${instance.utils.escapeHtml(token.content)}</code></pre>`;
      }
      try {
        return highlighter.codeToHtml(token.content, {
          lang,
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: false,
        });
      } catch {
        return `<pre class="code-plain"><code>${instance.utils.escapeHtml(token.content)}</code></pre>`;
      }
    };

    md = instance;
    return instance;
  }

  return {
    name: 'dsa-lessons',
    enforce: 'pre',
    resolveId(id) {
      if (id.startsWith(PREFIX)) return RESOLVED + id.slice(PREFIX.length);
      return undefined;
    },
    async load(id) {
      if (!id.startsWith(RESOLVED)) return undefined;
      const chapter = id.slice(RESOLVED.length);
      if (!/^ch\d{2}-[a-z0-9-]+$/.test(chapter)) {
        throw new Error(`Invalid lesson module: ${id}`);
      }
      const file = path.join(root, chapter, 'README.md');
      this.addWatchFile(file);
      const source = fs.readFileSync(file, 'utf8');
      const rendered = (await getMarkdown()).render(source);
      return `export default ${JSON.stringify(rendered)};`;
    },
  };
}
