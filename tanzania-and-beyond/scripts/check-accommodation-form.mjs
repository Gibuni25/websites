import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { Window } from 'happy-dom';
await build({entryPoints:['src/pages/AccommodationEnquiry.tsx'],outfile:'.wrangler/accommodation-form.mjs',bundle:true,packages:'external',platform:'node',format:'esm'});
const {AccommodationEnquiry}=await import('../.wrangler/accommodation-form.mjs');
const {createElement,act}=await import('react');const {createRoot}=await import('react-dom/client');
const window=new Window({url:'https://example.test/accommodation-enquiry'});
for(const key of ['window','document','HTMLElement','HTMLFormElement','FormData','Event'])globalThis[key]=key==='window'?window:window[key];
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
document.body.innerHTML='<div id="root"></div>';
const root=createRoot(document.getElementById('root'));let submitted;
const previous=globalThis.fetch;
globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/leads');submitted=JSON.parse(options.body);return new Response(JSON.stringify({id:'camp-ui-test'}),{status:201});};
try{
 await act(async()=>root.render(createElement(AccommodationEnquiry,{stay:'land-of-nature-camp'})));
 const form=document.querySelector('form');
 for(const [name,value] of Object.entries({name:'Test traveller',email:'test@example.com',date:'2027-03-15',travelers:'2',message:'Three nights in one twin room'}))form.elements.namedItem(name).value=value;
 await act(async()=>{form.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,20));});
 assert.equal(submitted.kind,'accommodation');assert.equal(submitted.packageId,'land-of-nature-camp');assert.equal(submitted.travelDate,'2027-03-15');assert.equal(submitted.travelers,'2');assert.equal(submitted.email,'test@example.com');
 assert.ok(document.querySelector('[role="status"]').textContent.includes('camp-ui-test'));
 console.log('Actual accommodation form submits the validated API payload and displays the enquiry reference.');
}finally{globalThis.fetch=previous;await act(async()=>root.unmount());await window.happyDOM.close();}
