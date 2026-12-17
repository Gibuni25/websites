import { existsSync } from 'node:fs';
import { copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { retiredMedia } from './retired-media.mjs';
import { build } from 'esbuild';
import { createBuilder, createServer } from 'vite';

const shell = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#f8f5ef">
  <meta name="referrer" content="strict-origin">
  <meta name="description" content="Plan a private safari or small-group journey in Tanzania, Kenya, Rwanda and Uganda with a locally owned safari company in Arusha.">
  <meta property="og:title" content="Tanzania &amp; Beyond | Tanzania Safaris">
  <meta property="og:description" content="Find your route through Tanzania, from the Serengeti to Zanzibar.">
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/playfair.woff2" as="font" type="font/woff2" crossorigin>
  <title>Tanzania &amp; Beyond | Tanzania Safaris</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`;

await writeFile('index.html', shell);
const ownerPreview = process.argv[2] === 'build' && existsSync('.openai/hosting.json') && !process.argv.includes('--public');
const define = { __OWNER_PREVIEW__: JSON.stringify(ownerPreview) };
if (process.env.SITES_MANAGED_LINUX_CONTAINER === '1') {
  process.env.CLOUDFLARE_DEV_REGISTRY_PATH ??= '.wrangler/dev-registry';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
}
if (process.argv[2] === 'dev') {
  const argumentsByFlag = new Map(process.argv.slice(3).flatMap((value, index, args) => value.startsWith('--') ? [[value, args[index + 1]]] : []));
  const host = argumentsByFlag.get('--host') || process.env.HOST || '0.0.0.0';
  const port = Number(argumentsByFlag.get('--port') || process.env.PORT || 5173);
  const server = await createServer({ define, server: { host, port, strictPort: true, allowedHosts: true } });
  await server.listen();
  server.printUrls();
} else {
  await rm("dist", { recursive: true, force: true });
  const builder = await createBuilder({ define });
  await builder.buildApp();
  for (const file of await readdir('dist/client/media')) {
    if (retiredMedia.test(file)) await rm('dist/client/media/' + file);
  }
  const prerender = '.wrangler/render-pages.mjs';
  await build({
    entryPoints: ['scripts/render-pages.tsx'], outfile: prerender,
    bundle: true, platform: 'node', format: 'esm', packages: 'external', loader: { '.css': 'empty' }, define,
  });
  const { renderPages } = await import('../' + prerender);
  await renderPages();
  if (ownerPreview) {
    await cp('preview-media', 'dist/client/media', { recursive: true });
    await mkdir('dist/.openai', { recursive: true });
    await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
    await cp('drizzle', 'dist/.openai/drizzle', { recursive: true });
  }
  const configPath = 'dist/server/wrangler.json';
  const deployment = JSON.parse(await readFile(configPath, 'utf8'));
  delete deployment.configPath;
  delete deployment.userConfigPath;
  if (!ownerPreview) {
    deployment.name = 'tanzania-and-beyond';
    deployment.topLevelName = deployment.name;
  }
  for (const binding of deployment.d1_databases ?? []) {
    binding.migrations_dir = ownerPreview ? '../.openai/drizzle' : '../../drizzle';
  }
  await writeFile(configPath, JSON.stringify(deployment, null, 2) + '\n');
}
