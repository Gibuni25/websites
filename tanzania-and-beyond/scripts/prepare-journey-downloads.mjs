// Optional editorial build step. Requires Python 3 with reportlab installed.
// PDFs are committed so normal production builds need no Python dependency.
import {build} from 'esbuild';
import {spawnSync} from 'node:child_process';
await build({stdin:{contents:"import {journeys} from './src/journeys';import {signatureDocument} from './src/signature-document';console.log(JSON.stringify({journeys,signatureDocument}));",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.wrangler/journey-download-data.mjs'});
const data=spawnSync(process.execPath,['.wrangler/journey-download-data.mjs'],{encoding:'utf8'});
if(data.status!==0)throw new Error('Could not read journey source');
const result=spawnSync('python',['scripts/generate-journey-downloads.py'],{input:data.stdout,encoding:'utf8'});
process.stdout.write(result.stdout);process.stderr.write(result.stderr);process.exitCode=result.status??1;
