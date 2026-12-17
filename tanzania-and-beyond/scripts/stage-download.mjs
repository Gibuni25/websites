import { mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
const zip = await readFile(process.argv[2]);
const root = 'public/downloads';
await mkdir(root, { recursive: true });
const partSize = 20 * 1024 * 1024;
const parts = [];
for (let start = 0, number = 1; start < zip.length; start += partSize, number++) {
  const name = 'nodejs-' + String(number).padStart(2, '0') + '.bin';
  await writeFile(root + '/' + name, zip.subarray(start, start + partSize));
  parts.push('/downloads/' + name);
}
for (const file of await readdir(root)) if (/^nodejs-\d{2}\.bin$/.test(file) && !parts.includes('/downloads/' + file)) await rm(root + '/' + file);
await writeFile(root + '/package.json', JSON.stringify({ parts, size: zip.length }) + '\n');
console.log(`Staged one ZIP download (${zip.length} bytes) across ${parts.length} hosting assets.`);
