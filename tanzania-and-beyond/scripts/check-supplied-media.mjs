import { readFile, readdir, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root = process.argv[2] || 'dist/client';
let checked = 0;
async function scan(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = folder + '/' + entry.name;
    if (entry.isDirectory()) await scan(path);
    else if (entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      for (const match of html.matchAll(/(?:src|poster)="(\/media\/[^\"]+)"/g)) { await stat(root + match[1]); checked++; }
      for (const match of html.matchAll(/srcSet="([^"]+)"/g)) for (const source of match[1].split(',')) await stat(root + source.trim().split(' ')[0]);
    }
  }
}
await scan(root);
const activities = await readFile(root + '/activities.html', 'utf8');
for (const subject of ['guided-walk', 'local-cooking', 'coffee-roasting', 'balloon-flight', 'migration-herds', 'crowned-crane']) assert.ok(activities.includes('guest-' + subject + '-1600.webp'), subject);
const files = (await readdir(root + '/media')).filter(file => /^guest-.+-1600\.webp$/.test(file));
assert.equal(files.length, 20);
for (const file of files) {
  const dimensions = execFileSync('identify', ['-format', '%w', root + '/media/' + file], { encoding: 'utf8' });
  assert.ok(Number(dimensions) >= (file.includes('crowned-crane') ? 1080 : 1600), file);
}
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', root + '/media/free-safari-film.mp4'], { encoding: 'utf8' }));
assert.equal(probe.streams[0].width, 3840); assert.equal(probe.streams[0].height, 2160);
const mobileProbe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', root + '/media/free-safari-film-mobile.mp4'], { encoding: 'utf8' }));
assert.equal(mobileProbe.streams[0].width, 1920); assert.equal(mobileProbe.streams[0].height, 1080);
console.log(`Verified ${checked} local media references, 19 supplied photos at 1600px and one at its native 1080px width, responsive alternatives, native 4K desktop and Full HD mobile video.`);
