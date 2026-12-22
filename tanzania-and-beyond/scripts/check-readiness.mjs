import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,stat,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {Window} from 'happy-dom';
await build({entryPoints:['src/features/StickyPlanner.tsx','src/features/QuickPlanner.tsx','src/features/usePageReadiness.ts','src/features/ResponsiveImage.tsx','src/media-films.ts'],outdir:'.wrangler/readiness-check',bundle:true,platform:'node',format:'esm',packages:'external',outExtension:{'.js':'.mjs'}});
const home=await readFile('dist/client/index.html','utf8');
const window=new Window({url:'https://example.test/'});
const doc=new window.DOMParser().parseFromString(home,'text/html');
const photos=[...doc.querySelectorAll('main img')].map(i=>i.getAttribute('src'));
assert.equal(new Set(photos).size,photos.length,'Homepage photographs must be distinct');
assert.ok(home.includes('dec17-hope-school-pupils-1600.webp'),'Approved Hope School photograph is public');
await stat('dist/client/media/dec17-hope-school-pupils-1600.webp');
async function uniquePagePhotos(folder) {
  for(const entry of await readdir(folder,{withFileTypes:true})) {
    const path=folder+'/'+entry.name;
    if(entry.isDirectory()) { if(!['media','downloads','assets'].includes(entry.name))await uniquePagePhotos(path);continue; }
    if(!path.endsWith('.html'))continue;
    const page=new window.DOMParser().parseFromString(await readFile(path,'utf8'),'text/html');
    const images=[...page.querySelectorAll('main img')].map(image=>image.getAttribute('src')).filter(src=>!/(?:membership|wordmark)/.test(src));
    assert.equal(new Set(images).size,images.length,path+' repeats a photograph');
  }
}
await uniquePagePhotos('dist/client');
for(const name of ['index','destinations/kenya','activities/golden-monkeys','stays','travel-info','about','plan'])assert.ok((await readFile('dist/client/'+name+'.html','utf8')).includes('sticky-trip-planner'),name+' missing persistent planner');
for(const name of ['staff','proposal'])assert.ok(!(await readFile('dist/client/'+name+'.html','utf8')).includes('sticky-trip-planner'),'private workflows excluded');
for(const name of ['home-safari-sequence-v2-1080.mp4','home-safari-sequence-v2-720.mp4'])assert.ok((await stat('dist/client/media/'+name)).size>1000,name);
const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0','dist/client/media/home-safari-sequence-v2-1080.mp4'],{encoding:'utf8'}));
assert.ok(duration>76 && duration<78,'Opening film contains one giraffe close-up, both elephant segments and the approved safari film');
assert.ok((await stat('dist/client/media/home-safari-sequence-v2-720.mp4')).size < (await stat('dist/client/media/home-safari-sequence-v2-1080.mp4')).size,'Mobile film is lighter');
assert.equal(doc.querySelectorAll('.brand-pillars .home-school-photo').length,1);
assert.equal(doc.querySelectorAll('.experience-photo-card').length,9);
assert.equal(doc.querySelectorAll('.experience-photo-card img').length,9,'Every homepage experience has its photograph');
assert.equal(doc.querySelectorAll('.home-responsible,.safari-films').length,0,'Duplicate homepage sections removed');
assert.ok(doc.querySelectorAll('img[srcset]').length>=20,'Responsive images enabled');
for(const key of ['window','document','HTMLElement','HTMLFormElement','FormData','Event','MutationObserver','Node','HTMLImageElement'])globalThis[key]=key==='window'?window:window[key];
Object.defineProperty(globalThis,'navigator',{configurable:true,value:window.navigator});globalThis.location=window.location;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
const {createElement,act}=await import('react');const {createRoot}=await import('react-dom/client');
const {StickyPlanner}=await import('../.wrangler/readiness-check/features/StickyPlanner.mjs');
const {QuickPlanner}=await import('../.wrangler/readiness-check/features/QuickPlanner.mjs');
const root=createRoot(document.createElement('div'));let opened=0;
await act(async()=>root.render(createElement(StickyPlanner,{language:'en',onOpen:()=>opened++})));
// Render into connected DOM for realistic locator/form behaviour.
await act(async()=>root.unmount());document.body.innerHTML='<div id="root"></div>';
const connected=createRoot(document.getElementById('root'));
await act(async()=>connected.render(createElement(StickyPlanner,{language:'en',onOpen:()=>opened++})));
await act(async()=>document.querySelector('.planner-minimise').click());assert.ok(document.querySelector('.is-compact'));
await act(async()=>document.querySelector('.sticky-plan-action').click());assert.equal(opened,1,'Minimised invitation still opens planner');
let payload;const previous=globalThis.fetch;globalThis.fetch=async(url,options)=>{payload=JSON.parse(options.body);return Response.json({id:'floating-test'});};
await act(async()=>connected.render(createElement(QuickPlanner,{language:'en',idPrefix:'floating-trip',onSuccess(){}})));
const form=document.querySelector('form');form.elements.namedItem('name').value='Test visitor';form.elements.namedItem('email').value='test@example.com';
await act(async()=>{form.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,20));});
assert.equal(payload.kind,'inquiry');assert.equal(payload.email,'test@example.com');assert.ok(document.querySelector('[role="status"]').textContent.includes('floating-test'));
assert.equal(document.querySelector('#floating-trip-title').textContent,'Start Planning Your Safari');
globalThis.fetch=previous;await act(async()=>connected.unmount());await window.happyDOM.close();
console.log('Readiness checks: unique homepage photos, persistent planner, working enquiry form, responsive images, combined looping film and moved school photograph.');
