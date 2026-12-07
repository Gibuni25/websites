import { Window } from 'happy-dom';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
await mkdir('.wrangler', { recursive: true });
await build({ entryPoints: ['src/localize-document.ts', 'src/native-locales.ts'], outdir: '.wrangler/language-check', bundle: true, platform: 'node', format: 'esm', outExtension: { '.js': '.mjs' } });
const { nativeLocales, selectNativeLocale } = await import('../.wrangler/language-check/native-locales.mjs');
const { localizeDocument } = await import('../.wrangler/language-check/localize-document.mjs');
const source = JSON.parse(await readFile('src/locale-source.json', 'utf8'));
if (!process.argv.includes('--dom-only')) for (const locale of nativeLocales.filter(code => code !== 'en')) {
  const dictionary = JSON.parse(await readFile('public/locales/' + locale + '.json', 'utf8'));
  const missing = source.filter(key => typeof dictionary[key] !== 'string' || !dictionary[key].trim());
  assert.deepEqual(missing, [], locale + ' missing translations');
  const protectedText = new Set(['Milimani Street, near Hope Girls and Boys School, Dodoma Road, Arusha, Tanzania']);
  if (locale === 'es') protectedText.add('Fotografías de safari adicionales facilitadas por Tanzania & Beyond. Vídeo de safari de Tembea Africa utilizado con permiso.');
  const untranslated = source.filter(key => key === dictionary[key] && key.split(/\s+/).length >= 12 && !protectedText.has(key) && !/\.jpe?g|Wikimedia|CC BY|No machine-readable|https?:/i.test(key));
  assert.deepEqual(untranslated, [], locale + ' untranslated prose');
  console.log(locale + ': ' + source.length + ' source entries covered');
}
for (const [country, code] of [['FR','fr'],['DE','de'],['IT','it'],['PT','pt'],['NL','nl'],['AE','ar'],['CN','zh'],['JP','ja'],['TZ','sw'],['ES','es'],['US','en']]) {
  assert.equal(selectNativeLocale(null, country, ['en-US']), code);
}
assert.equal(selectNativeLocale('ja', 'FR', ['de']), 'ja');
assert.equal(selectNativeLocale(null, null, ['fr-CA', 'en']), 'fr');
assert.equal(selectNativeLocale(null, 'CH', ['de-CH']), 'de');
assert.equal(selectNativeLocale(null, null, ['xx']), 'en');
const window = new Window({ url: 'https://example.test' });
for (const key of ['window', 'document', 'Node', 'NodeFilter', 'HTMLElement', 'MutationObserver']) globalThis[key] = key === 'window' ? window : window[key];
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
document.body.innerHTML = '<div id="root"></div>';
const { createElement, useState, act } = await import('react');
const { createRoot } = await import('react-dom/client');
const root = document.getElementById('root');
const reactRoot = createRoot(root);
function Interactive() {
  const [text, setText] = useState('Discover East Africa');
  return createElement('section', null,
    createElement('h1', { id: 'heading' }, text),
    createElement('button', { onClick: () => setText('Travel information') }, 'Contact'),
    createElement('input', { defaultValue: 'Contact', placeholder: 'Contact', id: 'visitor' }),
    createElement('select', { defaultValue: 'en' }, createElement('option', { value: 'en' }, 'Contact')),
    createElement('p', { className: 'user-message' }, 'Contact'),
    createElement('p', { 'data-no-translate': true }, 'Contact'));
}
await act(async () => reactRoot.render(createElement(Interactive)));
const heading = document.getElementById('heading');
const dictionary = { 'Discover East Africa': 'Découvrir l’Afrique de l’Est', 'Travel information': 'Informations de voyage', Contact: 'Contacter' };
const restore = localizeDocument(root, 'fr', dictionary);
assert.equal(heading.textContent, dictionary['Discover East Africa']);
assert.equal(document.getElementById('visitor').value, 'Contact');
assert.equal(document.getElementById('visitor').placeholder, 'Contacter');
assert.equal(root.querySelector('select').value, 'en');
assert.equal(root.querySelector('.user-message').textContent, 'Contact');
assert.equal(root.querySelector('[data-no-translate]').textContent, 'Contact');
await act(async () => { root.querySelector('button').click(); await new Promise(resolve => setTimeout(resolve, 40)); });
await new Promise(resolve => setTimeout(resolve, 40));
assert.equal(document.getElementById('heading'), heading, 'React element identity retained');
assert.equal(heading.textContent, dictionary['Travel information'], 'React update translated');
restore();
assert.equal(heading.textContent, 'Travel information');
const restoreArabic = localizeDocument(root, 'ar', { 'Travel information': 'معلومات السفر' });
assert.equal(heading.textContent, 'معلومات السفر');
restoreArabic();
assert.equal(heading.textContent, 'Travel information');
await act(async () => reactRoot.unmount());
// Exercise the actual React language hook, including persistence and load failures.
globalThis.localStorage = window.localStorage;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: window.navigator });
await build({ entryPoints: ['src/features/useNativeLanguages.ts'], outfile: '.wrangler/language-hook.mjs', bundle: true, platform: 'node', format: 'esm', packages: 'external' });
const { useNativeLanguages } = await import('../.wrangler/language-hook.mjs');
let failDutch = true;
const oldFetch = globalThis.fetch;
globalThis.fetch = async path => {
  const code = String(path).split('/').pop().split('.')[0];
  if (code === 'nl' && failDutch) return new Response('', { status: 404 });
  return Response.json({ Destinations: ({ fr: 'Destinations françaises', ar: 'الوجهات', nl: 'Bestemmingen' })[code] ?? 'Destinations' });
};
const hookRoot = createRoot(root);
function Harness({ country }) {
  const [base, setBase] = useState('en');
  const language = useNativeLanguages(country, false, setBase);
  return createElement('section', null,
    createElement('h1', null, base === 'es' ? 'Destinos' : 'Destinations'),
    createElement('select', { className: 'notranslate', value: language.current, onChange: event => language.select(event.target.value) }, language.languages.map(code => createElement('option', { key: code, value: code }, code))),
    createElement('input', { defaultValue: 'Guest name', id: 'name' }),
    createElement('output', { 'data-no-translate': true }, language.error ? 'error' : language.loading ? 'loading' : 'ready'));
}
const settle = async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 50)); }); await new Promise(resolve => setTimeout(resolve, 40)); };
await act(async () => hookRoot.render(createElement(Harness, { country: 'FR' })));
await settle();
assert.equal(root.querySelector('h1').textContent, 'Destinations françaises');
assert.equal(document.documentElement.lang, 'fr');
const select = async code => { await act(async () => { root.querySelector('select').value = code; root.querySelector('select').dispatchEvent(new window.Event('change', { bubbles: true })); }); await settle(); };
await select('ar');
assert.equal(root.querySelector('h1').textContent, 'الوجهات');
assert.equal(document.documentElement.dir, 'rtl');
assert.equal(localStorage.getItem('tanzania:native-language'), 'ar');
await act(async () => hookRoot.render(createElement(Harness, { country: 'DE' })));
await settle();
assert.equal(root.querySelector('select').value, 'ar', 'Saved choice overrides new country');
root.querySelector('input').value = 'Customer-entered details';
await select('en');
assert.equal(root.querySelector('h1').textContent, 'Destinations');
assert.equal(document.documentElement.dir, 'ltr');
assert.equal(root.querySelector('input').value, 'Customer-entered details');
await select('nl');
assert.equal(root.querySelector('output').textContent, 'error');
failDutch = false;
await select('nl');
assert.equal(root.querySelector('h1').textContent, 'Bestemmingen', 'Failed language can be retried');
assert.equal(root.querySelector('output').textContent, 'ready');
await act(async () => hookRoot.unmount());
globalThis.fetch = oldFetch;
await window.happyDOM.close();
console.log('All 11 regional choices, manual priority, browser fallback, React updates, repeat switching and untouched form/private values passed.');
