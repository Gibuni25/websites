import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = process.argv[2] || 'dist/client';
const escape = text => text.replaceAll('&', '&amp;').replaceAll("'", '&#x27;').replaceAll('"', '&quot;');
for (const [id, count] of [['tanzania-classic', 11], ['kenya-tanzania', 15], ['rwanda-tanzania', 15]]) {
  const html = await readFile(`${root}/safaris/${id}.html`, 'utf8');
  for (let day = 1; day <= count; day++) assert.ok(html.includes(`Day ${day}:`), `${id}: missing day ${day}`);
  assert.ok(!html.includes(`Day ${count + 1}:`), id + ': extra day');
  for (const text of ['Safari route', 'Your day-by-day journey', 'Customize This Safari', 'Important Safari Information', 'Zanzibar Beach Escape', 'Lucas Mhina Primary School']) assert.ok(html.includes(text), `${id}: ${text}`);
  assert.ok(!html.includes('From US$500'), 'removed public starting price');
  assert.ok(!html.includes('Seasonal prices'));
  assert.ok(!html.includes('Developer implementation notes'));
  assert.ok(html.includes(`safari=${id}`));
  for (const image of html.matchAll(/src="(\/media\/[^\"]+)"/g)) await stat(root + image[1]);
}
const home = await readFile(root + '/index.html', 'utf8');
for (const id of ['tanzania-classic', 'kenya-tanzania', 'rwanda-tanzania', 'uganda-primates']) assert.ok(home.includes('/safaris/' + id));
for (const id of ['great-migration', 'tanzania-family', 'luxury-tanzania', 'safari-zanzibar', 'uganda-primates', 'kilimanjaro-wildlife', 'photography-safari']) await stat(`${root}/safaris/${id}.html`);
console.log('Verified all 41 itinerary days, unchanged journey URLs, Uganda retention, customisation links, removed starting price, Zanzibar extensions and image assets.');
