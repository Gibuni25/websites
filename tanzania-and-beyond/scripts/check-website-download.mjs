import { build } from 'esbuild';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
await build({ entryPoints: ['server/website-download.ts'], outfile: '.wrangler/download-check.mjs', bundle: true, platform: 'node', format: 'esm' });
const { websiteDownload } = await import('../.wrangler/download-check.mjs');
const assets = { async fetch(request) {
  const path = resolve('public', '.' + new URL(request.url).pathname);
  try {
    const size = (await stat(path)).size;
    return new Response(request.method === 'HEAD' ? null : await readFile(path), { headers: { 'Content-Length': String(size) } });
  } catch { return new Response(null, { status: 404 }); }
} };
const url = 'https://example.com/tanzania-nodejs.zip';
const result = await websiteDownload(new Request(url), assets);
assert.equal(result.status, 200);
const bytes = Buffer.from(await result.arrayBuffer());
const expected = await readFile(process.argv[2]);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(bytes), hash(expected));
assert.equal(Number(result.headers.get('Content-Length')), bytes.length);
const head = await websiteDownload(new Request(url, { method: 'HEAD' }), assets);
assert.equal((await head.arrayBuffer()).byteLength, 0);
assert.equal(Number(head.headers.get('Content-Length')), bytes.length);
console.log('Single ZIP download verified byte-for-byte against the complete hosting package, including HEAD handling.');
for (const [path, type] of [['/client-completion-form.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],['/client-email.txt','text/plain; charset=utf-8'],['/website-status.txt','text/plain; charset=utf-8'],['/client-handover.zip','application/zip']]) {
  const file = await websiteDownload(new Request('https://example.com'+path), assets);
  assert.ok(file?.ok);assert.equal(file.headers.get('Content-Type'),type);assert.ok(file.headers.get('Content-Disposition').startsWith('attachment;'));
  assert.ok((await file.arrayBuffer()).byteLength>100);
  const head=await websiteDownload(new Request('https://example.com'+path,{method:'HEAD'}),assets);
  assert.equal((await head.arrayBuffer()).byteLength,0);
}
console.log('Client document/download attachment and HEAD checks passed.');
