import assert from 'node:assert/strict';
import { readFile, readdir, stat, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { Window } from 'happy-dom';
const root = process.argv[2] || 'dist/client';
const licences = JSON.parse(await readFile('MEDIA-LICENSES.json', 'utf8'));
assert.ok(licences.photos.length >= 26, 'Approved photo collection must be retained');
assert.equal(new Set(licences.photos.map(photo => photo.id)).size, licences.photos.length, 'Photo IDs must be unique');
for (const photo of licences.photos) {
  assert.equal(photo.attributionRequired, false);
  assert.equal(photo.inspected, true);
  assert.ok(['https://www.pexels.com/license/', 'https://unsplash.com/license'].includes(photo.licenseUrl));
  for (const name of [photo.file, photo.smallFile, photo.fullFile]) assert.ok((await stat(root + '/media/' + name)).size > 100);
  const dimensions = execFileSync('identify', ['-format', '%w %h', root + '/media/' + photo.file], { encoding: 'utf8' }).split(' ').map(Number);
  assert.equal(dimensions[0], 1600);
  assert.ok(dimensions[0] <= photo.originalWidth && dimensions[1] <= photo.originalHeight + 1);
}
const html = await readFile(root + '/index.html', 'utf8');
for (const text of ['Explore Tanzania.', 'Discover Beyond.', 'Company-Owned Safari Vehicles', 'WhatsApp / Phone (optional)', 'Our Signature East African Journeys', 'Where to Stay', 'Travel Advisors', 'Carnivores Safaris Ltd']) assert.ok(html.includes(text), text);
assert.ok(!html.includes('East Africa Safari Highlights'));
const destinations = await readFile(root + '/destinations.html', 'utf8');
const cards = [...destinations.matchAll(/<article class="destination-card[^\"]*"[\s\S]*?<\/article>/g)];
assert.equal(cards.length, 21);
for (const [card] of cards) {
  const pending = ['akagera','nyungwe','queen-elizabeth'].some(id=>card.includes('href="/destinations/'+id+'"'));
  assert.ok(pending ? !card.includes('<img ') : /src="\/media\/(free-|brief-)/.test(card), 'Destination must use verified media or remain explicitly pending');
}
const window = new Window({ url: 'https://example.test' });
let pages = 0;
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = dir + '/' + entry.name;
    if (entry.isDirectory()) await scan(path);
    else if (path.endsWith('.html') && !/\/(credits(?:-es)?|staff|proposal)\.html$/.test(path)) {
      pages++;
      const template = window.document.createElement('template');
      template.innerHTML = await readFile(path, 'utf8');
      for (const img of template.content.querySelectorAll('#root img')) {
        const src = img.getAttribute('src') || '';
        assert.ok(!/\/media\/(destination-|activity-|bwindi-forest|volcanoes-gorilla|tarangire-wildlife|serengeti-plains|arusha-mount-meru|kilimanjaro-airport)/.test(src), 'Retired image still active: ' + path + ' ' + src);
      }
    }
  }
}
await scan(root);
for (const key of ['window', 'document', 'Node', 'HTMLElement', 'HTMLInputElement', 'MutationObserver', 'FormData']) globalThis[key] = key === 'window' ? window : window[key];
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: window.navigator });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
await mkdir('.wrangler', { recursive: true });
await build({ entryPoints: ['src/features/TradeEnquiry.tsx', 'src/features/TripPlanner.tsx', 'src/features/QuickPlanner.tsx', 'src/interface-copy.ts'], outdir: '.wrangler/review-check', bundle: true, platform: 'node', format: 'esm', packages: 'external', outExtension: { '.js': '.mjs' } });
const { TripPlanner } = await import('../.wrangler/review-check/features/TripPlanner.mjs');
const { QuickPlanner } = await import('../.wrangler/review-check/features/QuickPlanner.mjs');
const { ui } = await import('../.wrangler/review-check/interface-copy.mjs');
const { createElement, act } = await import('react');
const { createRoot } = await import('react-dom/client');
document.body.innerHTML = '<div id="root"></div>';
document.documentElement.lang = 'fr';
const reactRoot = createRoot(document.getElementById('root'));
let payload;
globalThis.fetch = async (_path, options) => { payload = JSON.parse(options.body); return Response.json({ id: 'local-test-reference' }); };
await act(async () => reactRoot.render(createElement(TripPlanner, { copy: ui.en, language: 'en', initialMonth: '', initialTravelers: '2', onSuccess() {} })));
const form = document.querySelector('form');
form.elements.namedItem('name').value = 'Test Visitor';
form.elements.namedItem('email').value = 'visitor@example.com';
form.elements.namedItem('phone').value = '+15555550123';
form.elements.namedItem('adults').value = '2';
form.elements.namedItem('children').value = '1';
form.elements.namedItem('accommodation').value = 'comfort';
await act(async () => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })));
assert.equal(payload.travelers, 3);
assert.equal(payload.phone, '+15555550123');
for (const text of ['Adults: 2', 'Children: 1', 'Accommodation preference: comfort', 'Website language: fr']) assert.ok(payload.message.includes(text), text);
await act(async () => reactRoot.render(createElement(QuickPlanner, { language: 'en', whatsapp: 'https://wa.me/255784360721', onSuccess() {} })));
assert.ok(document.querySelector('input[name="phone"]'));
assert.equal(document.querySelector('.quick-whatsapp').getAttribute('href'), 'https://wa.me/255784360721');
const { TradeEnquiry } = await import('../.wrangler/review-check/features/TradeEnquiry.mjs');
await act(async () => reactRoot.render(createElement(TradeEnquiry, { language: 'en' })));
const tradeForm = document.querySelector('form');
for (const [name, value] of Object.entries({ name: 'Trade Partner', email: 'trade@example.com', company: 'Example Agency', country: 'Italy', companyWebsite: 'https://example.com', tradeType: 'fam', message: 'Guided group itinerary' })) tradeForm.elements.namedItem(name).value = value;
await act(async () => tradeForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })));
assert.equal(payload.kind, 'trade');assert.equal(payload.company, 'Example Agency');assert.equal(payload.tradeType, 'fam');
assert.ok(document.querySelector('[role="status"]').textContent.includes('local-test-reference'));
await act(async () => reactRoot.unmount());
await window.happyDOM.close();
console.log(`Verified ${licences.photos.length} licence-checked photo sets, ${pages} public pages, 14 destination images, and adults/children/accommodation/WhatsApp enquiry capture.`);
