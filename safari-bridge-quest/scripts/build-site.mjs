import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './generate-pages.mjs';
import './enhance-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.name === 'dist' || entry.name === '.git' || entry.name === '.openai' || entry.name === 'assets' || entry.name === 'scripts' || entry.name === 'README.md') continue;
  if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.css') || entry.name.endsWith('.js') || entry.name === 'robots.txt' || entry.name === 'sitemap.xml')) {
    await cp(path.join(root, entry.name), path.join(output, entry.name));
  }
}
await cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
console.log(`Built ${await readdir(output).then(files => files.length)} static entries into dist/`);
