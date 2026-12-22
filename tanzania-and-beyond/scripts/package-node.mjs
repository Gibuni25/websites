import { collectPublicMedia } from './public-media.mjs';
import { build, transform } from 'esbuild';
import { chmod, cp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { resolve, relative, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const output = resolve(process.argv[2] || '/workspace/shared/downloads/tanzania-node');
// Self-hosted packages must use public assets and public-rendered React pages,
// rather than inheriting owner-only preview photographs from a previous build.
execFileSync(process.execPath, ['scripts/site.mjs', 'build', '--public'], { stdio: 'inherit' });
await mkdir(output, { recursive: true });
await cp('hosting/node', output, { recursive: true });
await cp('client-handover', output + '/client-handover', { recursive: true });
await cp('drizzle', output + '/drizzle', { recursive: true });
await cp('LAUNCH-GUIDE.md', output + '/LAUNCH-GUIDE.md');
await cp('MEDIA-LICENSES.json', output + '/MEDIA-LICENSES.json');
await cp('REVIEW-NOTES.md', output + '/REVIEW-NOTES.md');
const requiredMedia = await collectPublicMedia();
await cp('dist/client', output + '/public', { recursive: true, filter: path => (!path.startsWith('dist/client/media/') || requiredMedia.has('/media/' + path.split('/').at(-1))) && (!path.includes('/downloads/') || /\.pdf$/.test(path)) && !path.endsWith('.zip') && !path.endsWith('.bin') && !/\/safari-(?:hero-(?:full-hd|mobile)|film(?:-hd)?)\.mp4$/.test(path) && !/\/(lucas-john-mhina-portrait|hope-girls-boys-school)\.webp$/.test(path) });
// Public assets must remain readable after extraction on shared hosting.
// Secrets and runtime data are outside this tree and are never normalised here.
async function publicPermissions(folder) {
  await chmod(folder, 0o755);
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = folder + '/' + entry.name;
    if (entry.isDirectory()) await publicPermissions(path);
    else if (entry.isFile()) await chmod(path, 0o644);
  }
}
await publicPermissions(output + '/public');
for (const file of ['home-safari-sequence-v2-1080.mp4', 'home-safari-sequence-v2-720.mp4', 'free-safari-film-poster.webp']) {
  if ((await stat(output + '/public/media/' + file)).size < 100) throw new Error('Missing safari film asset: ' + file);
}
for (const locale of ['es', 'fr', 'de', 'it', 'pt', 'nl', 'ar', 'zh', 'ja', 'sw']) {
  const dictionary = JSON.parse(await readFile(output + '/public/locales/' + locale + '.json', 'utf8'));
  if (Object.keys(dictionary).length < 1000) throw new Error('Incomplete language asset: ' + locale);
  await chmod(output + '/public/locales/' + locale + '.json', 0o644);
}
await chmod(output + '/public/locales', 0o755);
for (const badge of ['nta', 'tato', 'cato', 'atta', 'ata']) {
  const filename = `membership-${badge}.webp`;
  const image = await readFile(output + '/public/media/' + filename);
  if (image.length < 100) throw new Error('Missing or invalid membership image: ' + filename);
  await chmod(output + '/public/media/' + filename, 0o644);
  for (const page of ['index.html', 'about.html']) {
    if (!(await readFile(output + '/public/' + page, 'utf8')).includes('/media/' + filename)) throw new Error('Membership logo is not rendered: ' + badge);
  }
}
await build({ entryPoints: ['server/index.ts'], outfile: output + '/application.mjs', bundle: true, platform: 'node', format: 'esm', target: 'node22', define: { __OWNER_PREVIEW__: 'false' } });
await writeFile(output + '/package.json', JSON.stringify({ name: 'tanzania-and-beyond-node', private: true, type: 'module', engines: { node: '>=22.13.0' }, scripts: { start: 'node app.cjs' } }, null, 2));
// Include editable JavaScript/React sources, stripping TypeScript annotations.
async function sources(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = folder + '/' + entry.name;
    if (entry.isDirectory()) { await sources(path); continue; }
    const destination = output + '/source/' + path.replace(/\.tsx$/, '.jsx').replace(/\.ts$/, '.js');
    await mkdir(dirname(destination), { recursive: true });
    if (/\.tsx?$/.test(path)) {
      const result = await transform(await readFile(path, 'utf8'), { loader: path.endsWith('.tsx') ? 'tsx' : 'ts', jsx: 'preserve', target: 'es2022' });
      await writeFile(destination, result.code);
    } else await cp(path, destination);
  }
}
await sources('src'); await sources('server');
await writeFile(output + '/source/README.txt', 'Editable JavaScript and React JSX source is included here. The runnable server bundle is ../application.mjs. The public folder contains the built React pages. Keep provider secrets in environment variables.\n');
console.log(output);
