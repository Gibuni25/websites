import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = join(projectRoot, 'dist');
const requiredFiles = ['index.html', 'app.js', 'content-pages.js', 'institutional-pages.js', 'styles.css'];

for (const file of requiredFiles) {
  await stat(join(projectRoot, file));
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
for (const file of requiredFiles) {
  await cp(join(projectRoot, file), join(outputDirectory, file));
}
await cp(join(projectRoot, 'assets'), join(outputDirectory, 'assets'), { recursive: true });
console.log(`Prepared ${requiredFiles.length} site files and ${ (await readdir(join(projectRoot, 'assets'))).length } asset entries in dist.`);

