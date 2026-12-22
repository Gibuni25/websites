import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {Window} from 'happy-dom';
import {build} from 'esbuild';
const window=new Window({url:'https://example.test/'});
const parse=async(path)=>new window.DOMParser().parseFromString(await readFile('dist/client/'+(path||'index')+'.html','utf8'),'text/html');
const home=await parse('');
for(const country of ['tanzania','kenya','rwanda','uganda'])assert.ok(home.querySelector('.country-editorial-grid a[href="/destinations/'+country+'"]'));
for(const path of ['safari-guides','journal','trade-resources','privacy'])assert.equal((await parse(path)).querySelectorAll('main h1').length,1,path);
assert.equal((await parse('journal')).querySelectorAll('.journal-article').length,10);
for(const path of ['safaris/tanzania-classic','safaris/kenya-tanzania'])assert.ok(!(await readFile('dist/client/'+path+'.html','utf8')).includes('Rwanda primate trekking'),path);
assert.ok((await readFile('dist/client/safaris/rwanda-tanzania.html','utf8')).includes('Rwanda primate trekking'));
assert.ok(!(await readFile('dist/client/safaris/rwanda-tanzania.html','utf8')).includes('Journey 03'));
await build({entryPoints:['src/journeys.ts','src/features/TripPlanner.tsx'],bundle:true,platform:'node',format:'esm',packages:'external',outdir:'.wrangler/visual-check',outExtension:{'.js':'.mjs'}});
const {journeys}=await import('../.wrangler/visual-check/journeys.mjs');
for(const journey of journeys){const doc=await parse('safaris/'+journey.id);assert.ok(doc.querySelector('svg.route-map'));const href='/downloads/journey-'+journey.id+'.pdf';assert.ok(doc.querySelector('a[href="'+href+'"]'));assert.equal((await readFile('dist/client'+href)).subarray(0,5).toString(),'%PDF-');}
const countryTravel=await parse('travel-info');for(const country of ['tanzania','kenya','rwanda','uganda'])assert.ok(countryTravel.getElementById('country-'+country));
for(const path of ['index','plan']){const doc=await parse(path);assert.ok(doc.querySelector('input[name="duration"][max="60"]'));assert.ok(doc.querySelector('input[name="flexibleDates"]'));assert.ok(doc.querySelector('a[href="/privacy"]'));assert.ok(doc.querySelector('.bot-field[aria-hidden="true"] input[tabindex="-1"]'));}
for(const link of (await parse('trade-resources')).querySelectorAll('a[href$=".pdf"]'))await access('dist/client'+link.getAttribute('href'));
globalThis.document=window.document;document.documentElement.lang='en';let payload;globalThis.fetch=async(url,options)=>{payload=JSON.parse(options.body);return Response.json({id:'guide-check'});};
const {submitTripEnquiry}=await import('../.wrangler/visual-check/features/TripPlanner.mjs');const data=new window.FormData();for(const [k,v] of Object.entries({name:'Test',email:'test@example.com',duration:'14',flexibleDates:'on'}))data.set(k,v);await submitTripEnquiry(data,'en');assert.ok(payload.message.includes('Dates are flexible'));assert.ok(payload.message.includes('Approximate duration (days): 14'));
data.set('duration','900');await submitTripEnquiry(data,'en');assert.ok(!payload.message.includes('Approximate duration'));
console.log('Visual guide: country cards, 10 journey maps/PDFs, scoped Rwanda notes, 4 new pages, country travel anchors and flexible-date/duration payloads verified.');await window.happyDOM.close();
