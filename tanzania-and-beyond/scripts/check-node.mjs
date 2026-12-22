import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const folder = resolve(process.argv[2]);
const temporary = await mkdtemp(tmpdir() + '/tanzania-node-test-');
const token = randomBytes(32).toString('hex');
const port = 19387;
const origin = `http://127.0.0.1:${port}`;
const app = spawn(process.execPath, ['app.cjs'], { cwd: folder, env: { ...process.env, PORT: String(port), PUBLIC_SITE_URL: origin, RATE_LIMIT_SECRET: randomBytes(32).toString('hex'), STAFF_ADMIN_TOKEN: token, DATABASE_PATH: temporary + '/test.sqlite' }, stdio: ['ignore', 'pipe', 'pipe'] });
let errors = ''; app.stderr.on('data', value => { errors += value; });
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(origin + '/api/config')).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  for (const path of ['/', '/about', '/safaris', '/journal', '/safari-guides', '/trade-resources', '/privacy', '/staff', '/proposal', '/robots.txt', '/sitemap.xml']) assert.equal((await fetch(origin + path)).status, 200, path);
  for (const code of ['es', 'fr', 'de', 'it', 'pt', 'nl', 'ar', 'zh', 'ja', 'sw']) {
    const response = await fetch(origin + '/locales/' + code + '.json');
    assert.equal(response.status, 200, code + ' language file');
    assert.ok(response.headers.get('Content-Type')?.includes('application/json'));
    assert.ok(Object.keys(await response.json()).length >= 1041, code + ' language coverage');
  }
  for (const name of ['tanzania-classic','kenya-tanzania','rwanda-tanzania','uganda-primates']) {
    const response = await fetch(origin + '/downloads/journey-' + name + '.pdf');
    assert.equal(response.status, 200, name + ' journey PDF');
    assert.ok(response.headers.get('Content-Type')?.includes('application/pdf'));
    assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,5).toString(), '%PDF-');
  }
  assert.equal((await fetch(origin + '/downloads/client-email.txt')).status,404,'Internal client documents excluded from public runtime assets');
  assert.equal((await fetch(origin + '/api/staff/leads')).status, 401);
  assert.equal((await fetch(origin + '/data/test.sqlite')).status, 404);
  assert.equal((await fetch(origin + '/.env')).status, 404);
  for (const privatePath of ['/backup.mjs', '/check-configuration.mjs', '/POLICY-DRAFTS-FOR-APPROVAL.txt', '/backups/safari.sqlite']) assert.equal((await fetch(origin + privatePath)).status, 404, privatePath);
  const post = async (path, data, auth = false, otherOrigin = origin) => fetch(origin + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: otherOrigin, ...(auth ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(data) });
  const lead = await post('/api/leads', { kind: 'inquiry', name: 'Node test', email: 'node-test@example.com', travelers: 2 });
  assert.equal(lead.status, 201, await lead.clone().text());
  const id = (await lead.json()).id;
  assert.equal((await post('/api/leads', { kind: 'inquiry', email: 'bad' })).status, 400);
  assert.equal((await post('/api/leads', {}, false, 'https://other.example')).status, 403);
  const tradeData = { kind: 'trade', name: 'Trade Partner', email: 'trade-test@example.com', company: 'Example Travel', country: 'Germany', companyWebsite: 'https://example.com', tradeType: 'rates', message: 'Private family safari proposal', language: 'en' };
  const tradeResponse = await post('/api/leads', tradeData);
  assert.equal(tradeResponse.status, 201, await tradeResponse.clone().text());
  const tradeId = (await tradeResponse.json()).id;
  const campData={kind:'accommodation',name:'Camp test',email:'camp-test@example.com',packageId:'land-of-nature-camp',travelDate:'2027-03-15',travelers:2,message:'Three nights, one twin room'};
  const campResponse=await post('/api/leads',campData);assert.equal(campResponse.status,201,await campResponse.clone().text());
  const campId=(await campResponse.json()).id;
  assert.equal((await post('/api/leads',{...campData,packageId:'invalid'})).status,400);
  assert.equal((await post('/api/leads',{...campData,message:''})).status,400);
  assert.equal((await post('/api/leads', { ...tradeData, company: '' })).status, 400);
  assert.equal((await post('/api/leads', { ...tradeData, companyWebsite: 'javascript:alert(1)' })).status, 400);
  const inbox = await fetch(origin + '/api/staff/leads', { headers: { Authorization: 'Bearer ' + token } });
  assert.equal(inbox.status, 200, await inbox.clone().text());
  const leadRows = (await inbox.json()).leads;
  assert.ok(leadRows.some(lead => lead.id === id));
  const campLead=leadRows.find(lead=>lead.id===campId);assert.equal(campLead.package_id,'accommodation:land-of-nature-camp');assert.ok(campLead.message.startsWith('Accommodation enquiry'));
  const tradeLead = leadRows.find(lead => lead.id === tradeId);
  assert.equal(tradeLead.package_id, 'travel-trade');
  for (const text of ['Example Travel', 'Germany', 'Trade rates', 'Private family safari proposal']) assert.ok(tradeLead.message.includes(text));
  assert.equal((await post('/api/staff/leads', { id, status: 'contacted', notes: 'Test saved' }, true)).status, 200);
  const range = await fetch(origin + '/media/home-safari-sequence-v2-1080.mp4', { headers: { Range: 'bytes=0-99' } });
  assert.equal(range.status, 206); assert.equal((await range.arrayBuffer()).byteLength, 100);
  const tail = await fetch(origin + '/media/home-safari-sequence-v2-1080.mp4', { headers: { Range: 'bytes=-100' } });
  assert.equal(tail.status, 206); assert.equal((await tail.arrayBuffer()).byteLength, 100);
  for (const value of ['bytes=-0', 'bytes=100-10', 'bytes=999999999999999999999-', 'bytes=-']) {
    const invalid = await fetch(origin + '/media/home-safari-sequence-v2-1080.mp4', { headers: { Range: value } });
    assert.equal(invalid.status, 416, value); assert.ok(invalid.headers.get('Content-Range')?.startsWith('bytes */'));
  }
  const head = await fetch(origin + '/media/home-safari-sequence-v2-1080.mp4', { method: 'HEAD', headers: { Range: 'bytes=-100' } });
  assert.equal(head.status, 206); assert.equal(head.headers.get('Content-Length'), '100'); assert.equal((await head.arrayBuffer()).byteLength, 0);
  const cached = await fetch(origin + '/media/free-safari-film-poster.webp');
  assert.equal(cached.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.ok(cached.headers.get('Cache-Control')?.includes('max-age=3600'));
  assert.ok(cached.headers.get('Content-Security-Policy')?.includes("object-src 'none'"));
  const etag = cached.headers.get('ETag');assert.ok(etag);await cached.arrayBuffer();
  assert.equal((await fetch(origin + '/media/free-safari-film-poster.webp', { headers: { 'If-None-Match': etag } })).status, 304);
  const compressed = await fetch(origin + '/about', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(compressed.headers.get('Content-Encoding'), 'gzip');assert.ok((await compressed.text()).includes('Tanzania'));
  const plain = await fetch(origin + '/about', { headers: { 'Accept-Encoding': 'gzip;q=0' } });
  assert.equal(plain.headers.get('Content-Encoding'), null);assert.ok(plain.headers.get('Vary')?.includes('Accept-Encoding'));assert.ok((await plain.text()).includes('Tanzania'));
  assert.equal((await fetch(origin + '/api/config', { headers: { 'Accept-Encoding': 'gzip' } })).headers.get('Content-Encoding'), null);
  assert.ok((await stat(temporary + '/test.sqlite')).size > 0);
  console.log('Node checks passed: public routes, all language assets, SQLite migrations, enquiry storage, staff authentication and updates, origin protection, private files, video byte ranges.');
} finally { app.kill('SIGTERM'); await new Promise(resolve => app.once('exit', resolve)); if (errors.includes('Request failed')) console.error(errors); }
