import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {Window} from 'happy-dom';
import {renderToString} from 'react-dom/server';
import {createElement,act} from 'react';
import {hydrateRoot} from 'react-dom/client';
await build({entryPoints:['src/App.tsx'],outfile:'.wrangler/hydration-app.mjs',bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},define:{__OWNER_PREVIEW__:'false'}});
const{App}=await import('../.wrangler/hydration-app.mjs');
const markup=renderToString(createElement(App,{pathname:'/',search:'',language:'en'}));
const window=new Window({url:'https://example.test/'});
for(const key of ['window','document','Node','NodeFilter','HTMLElement','HTMLImageElement','HTMLMediaElement','MutationObserver','IntersectionObserver','localStorage'])globalThis[key]=key==='window'?window:window[key];
Object.defineProperty(globalThis,'navigator',{configurable:true,value:window.navigator});globalThis.location=window.location;
globalThis.requestAnimationFrame=window.requestAnimationFrame.bind(window);globalThis.cancelAnimationFrame=window.cancelAnimationFrame.bind(window);globalThis.IS_REACT_ACT_ENVIRONMENT=true;
window.HTMLMediaElement.prototype.play=async function(){};window.HTMLMediaElement.prototype.pause=function(){};
const previous=globalThis.fetch;globalThis.fetch=async path=>Response.json(String(path).includes('/rates')?{rates:{USD:1}}:{currency:'USD',country:'US',ads:{},payments:{enabled:false}});
document.body.innerHTML='<div id="root">'+markup+'</div>';const firstImage=document.querySelector('.hero-image');const firstHeading=document.querySelector('h1');const errors=[];let root;
try{
 await act(async()=>{root=hydrateRoot(document.getElementById('root'),createElement(App,{pathname:'/',search:'',language:'en'}),{onRecoverableError:e=>errors.push(e.message)});await new Promise(r=>setTimeout(r,100));});
 assert.deepEqual(errors,[],'No hydration rebuilds or mismatches');assert.equal(document.querySelector('.hero-image'),firstImage,'Hero image request and DOM are retained');assert.equal(document.querySelector('h1'),firstHeading,'First-paint heading is retained');
 console.log('Hydration preserves the pre-rendered homepage, hero image and heading without rebuilding the page.');
}finally{globalThis.fetch=previous;if(root)await act(async()=>root.unmount());await window.happyDOM.close();}
