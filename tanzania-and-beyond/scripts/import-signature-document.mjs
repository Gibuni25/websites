import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

const xml = execFileSync('unzip', ['-p', process.argv[2], 'word/document.xml'], { encoding: 'utf8' });
const decode = text => text.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const lines = xml.split('</w:p>').map(decode).map(text => text.trim()).filter(Boolean);
const ids = ['tanzania-classic', 'kenya-tanzania', 'rwanda-tanzania'];
const records = {};
for (let i = 0; i < 3; i++) {
  const start = lines.indexOf('SIGNATURE JOURNEY 0' + (i + 1));
  const end = i < 2 ? lines.indexOf('SIGNATURE JOURNEY 0' + (i + 2)) : lines.indexOf('Extend Your Journey: Zanzibar Beach Escape');
  const block = lines.slice(start + 1, end);
  const between = (a, b) => block.slice(block.indexOf(a) + 1, block.indexOf(b));
  const days = [];
  for (const line of between('Day-by-day itinerary', 'Journey highlights')) {
    if (/^Day \d+:/.test(line)) days.push({ title: line, paragraphs: [] });
    else days.at(-1).paragraphs.push(line);
  }
  const expected = i === 0 ? 11 : 15;
  if (days.length !== expected) throw new Error('Unexpected day count for ' + ids[i]);
  records[ids[i]] = { title: block[0], duration: block[1], route: between('Safari route', 'Journey overview').join(' '), overview: between('Journey overview', 'Day-by-day itinerary'), days, highlights: block.slice(block.indexOf('Journey highlights') + 1) };
}
const extension = lines[lines.indexOf('Extend Your Journey: Zanzibar Beach Escape') + 2];
const community = lines[lines.indexOf('Travel With Purpose: Cultural & Community Experiences') + 1];
const notes = lines.slice(lines.indexOf('Important Safari Information') + 1, lines.indexOf('Explore Tanzania. Discover Beyond.', lines.indexOf('Important Safari Information')));
const faq = [];
for (let i = 0; i < notes.length; i += 2) faq.push({ title: notes[i], description: notes[i + 1] });
await writeFile('src/signature-document.ts', '// Imported customer-facing copy from the approved Signature Journeys document.\nexport const signatureDocument = ' + JSON.stringify(records, null, 2) + ';\nexport const signatureExtension = ' + JSON.stringify(extension) + ';\nexport const signatureCommunity = ' + JSON.stringify(community) + ';\nexport const signatureNotes = ' + JSON.stringify(faq, null, 2) + ';\n');
console.log('Imported three existing journeys: 11, 15 and 15 days. Developer instructions excluded.');
