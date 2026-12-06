import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { lessonPlugin } from './scripts/lesson-plugin.ts';

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * Vite builds a multi-page app. Every chapter that has an index.html is a page,
 * plus the course map. A chapter folder without an index.html is simply not
 * built yet — the registry test catches registry/page drift.
 */
function discoverPages(): Record<string, string> {
  const input: Record<string, string> = { map: path.join(root, 'index.html') };
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^ch\d{2}-/.test(entry.name)) continue;
    const file = path.join(root, entry.name, 'index.html');
    if (fs.existsSync(file)) input[entry.name] = file;
  }
  return input;
}

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), lessonPlugin(root)],
  server: { port: 3002, strictPort: true },
  preview: { port: 3002, strictPort: true },
  build: {
    rollupOptions: { input: discoverPages() },
  },
});
