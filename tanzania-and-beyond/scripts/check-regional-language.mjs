import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
await mkdir('.wrangler', { recursive: true });
await build({ entryPoints: ['src/regional-language.ts'], outfile: '.wrangler/regional-check.mjs', bundle: true, platform: 'node', format: 'esm' });
const { chooseTranslationLanguage: choose, chooseNativeLanguage: native } = await import('../.wrangler/regional-check.mjs');
assert.equal(native(null, 'ES', ['en-US']), 'es');
assert.equal(native(null, 'MX', ['en']), 'es');
assert.equal(native(null, 'US', ['es']), 'en');
assert.equal(native(null, 'FR', ['fr']), 'en');
assert.equal(native('en', 'ES', ['es']), 'en');
assert.equal(native('es', 'GB', ['en']), 'es');
assert.equal(native(null, null, ['fr-FR', 'es-ES', 'en']), 'es');
assert.equal(native(null, 'XX', ['es-MX']), 'es');
assert.equal(native(null, null, ['ja']), 'en');
const enabled = ['en', 'es', 'fr', 'de', 'it', 'ar', 'zh', 'sw'];
for (const [country, expected] of [['FR','fr'], ['DE','de'], ['ES','es'], ['IT','it'], ['AE','ar'], ['CN','zh'], ['TZ','sw']]) {
  assert.equal(choose(null, country, ['en-US'], enabled), expected);
}
assert.equal(choose('de', 'FR', ['es'], enabled), 'de', 'Explicit preference wins');
assert.equal(choose(null, null, ['fr-CA', 'en'], enabled), 'fr', 'Browser fallback');
assert.equal(choose(null, 'CH', ['de-CH'], enabled), 'de', 'Multilingual region browser fallback');
assert.equal(choose(null, 'JP', ['ja', 'it'], enabled), 'it', 'Unavailable regional language falls back');
assert.equal(choose('xx', 'XX', ['xx'], enabled), 'en');
assert.equal(choose(null, 'FR', ['fr'], ['en', 'es']), 'en', 'Never offer unconfigured translations');
console.log('Regional language tests passed: country selection, saved overrides, browser fallback and unavailable languages.');
