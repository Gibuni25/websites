import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = process.argv[2] || 'dist/client';
const html = await readFile(root + '/activities.html', 'utf8');
const cards = [...html.matchAll(/<article class="destination-card activity-card"[\s\S]*?<\/article>/g)];
assert.equal(cards.length, 23);
for (const [card] of cards) {
  const illustrated = /id="(?:canopy|night-drives|honeymoon|bush-breakfast|sundowners|conservation|education)"/.test(card);
  assert.ok(illustrated ? card.includes('activity-illustration') && !card.includes('<img ') : card.includes('<img '), 'Activity visual does not match the agreed photograph/illustration treatment');
}
for (const match of html.matchAll(/(?:src|href)="(\/media\/[^\"]+)"/g)) await stat(root + match[1]);
for (const name of ['cheetah-mother-cubs', 'ngorongoro-young-lions', 'amboseli-elephants', 'bwindi-gorilla', 'lioness-cub', 'kibale-chimpanzee-close']) assert.ok(html.includes('/media/free-' + name + '-original.webp'));
assert.ok(html.includes('free-safari-roof-guests-1600.webp'));
assert.ok(!/src="[^"]+-original\.webp"/.test(html), 'Gallery must load responsive previews instead of full originals');
console.log('Verified 16 appropriate activity photographs, seven deliberate illustrated activities, six full-resolution wildlife gallery links and local media assets.');
