import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { build } from 'esbuild';
import { Window } from 'happy-dom';
await build({entryPoints:['src/routes.ts','src/discover-data.ts'],outdir:'.wrangler/brief-check',bundle:true,platform:'node',format:'esm',outExtension:{'.js':'.mjs'}});
const {pagePaths,readPage}=await import('../.wrangler/brief-check/routes.mjs');
const {activities,destinations}=await import('../.wrangler/brief-check/discover-data.mjs');
assert.equal(destinations.length,21);assert.equal(new Set(pagePaths).size,pagePaths.length);
const window=new Window();
for(const path of pagePaths){
 assert.notEqual(readPage(path).kind,'notFound',path);
 const html=await readFile('dist/client'+(path==='/'?'/index':path)+'.html','utf8');
 const doc=new window.DOMParser().parseFromString(html,'text/html');
 assert.equal(doc.querySelectorAll('main h1').length,1,path+' needs one main heading');
 for(const image of doc.querySelectorAll('img[src^="/media/"]')) await access('dist/client'+image.getAttribute('src'));
 for(const link of doc.querySelectorAll('a[href^="/"]')){
  const href=link.getAttribute('href').split(/[?#]/)[0];
  if(href==='/')continue;
  if(/\.[a-z0-9]+$/.test(href))continue;
  assert.notEqual(readPage(href).kind,'notFound',path+' broken internal route '+href);
 }
}
for(const activity of activities) assert.equal(readPage('/activities/'+activity.id).kind,'experience');
for(const country of ['tanzania','kenya','rwanda','uganda']) assert.equal(readPage('/destinations/'+country).kind,'country');
const home=await readFile('dist/client/index.html','utf8');
for(const text of ['Moments That Stay With You','East Africa Is Our Home. Sharing It Is Our Passion.','Exceptional Professional Guides','Lucas John Mhina | Founder &amp; Managing Director','Your African Journey Begins Here.'])assert.ok(home.includes(text),text);
assert.ok(!home.includes('Signature Safari Camps</span>'),'camp ownership statistic removed');
assert.ok(!home.includes('brief-guest-photographer'),'uncleared guest portrait excluded');
assert.ok(!home.includes('ElderTreks'),'partner image excluded');
await access('dist/client/pre-departure-guide.pdf');
console.log(`Illustrated brief: ${pagePaths.length} pages, ${destinations.length} destinations, ${activities.length} individual experience routes, media and internal links verified.`);
await window.happyDOM.close();
