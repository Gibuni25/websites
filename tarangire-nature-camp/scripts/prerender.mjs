import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const outputDirectory = path.resolve('dist');
const server = await createServer({
  configFile: path.resolve('vite.config.js'),
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
});

function escapeAttribute(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMeta(html, pattern, key, value) {
  const escapedValue = escapeAttribute(value);
  return html.replace(pattern, `<meta ${key} content="${escapedValue}" />`);
}

try {
  const [{ App, routeMap, resolvePage }, { site }] = await Promise.all([
    server.ssrLoadModule('/src/main.jsx'),
    server.ssrLoadModule('/src/data.jsx'),
  ]);
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
  const paths = [...new Set([...Object.keys(routeMap), ...Object.keys(site.accommodationPages ?? {}), ...Object.keys(site.destinationPages ?? {}), ...Object.keys(site.storyPages ?? {})])];

  for (const pathname of paths) {
    const normalizedPath = pathname.replace(/\/$/, '') || '/';
    const { pageKey, page } = resolvePage(normalizedPath);
    const title = pageKey === 'home' ? site.title : `${page?.title ?? 'Page not found'} | ${site.name}`;
    const description = page?.lede ?? site.description;
    const canonical = `${site.domain}${normalizedPath === '/' ? '/' : `${normalizedPath}/`}`;
    const appHtml = renderToString(React.createElement(App, { pathname: normalizedPath }));
    const emptyRoot = '<div id="root"></div>';
    if (!template.includes(emptyRoot)) throw new Error('Could not find the app root in the built HTML template.');
    let html = template.replace(emptyRoot, `<div id="root">${appHtml}</div>`);

    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(title)}</title>`);
    html = replaceMeta(html, /<meta name="description"[^>]*>/, 'name="description"', description);
    html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeAttribute(canonical)}" />`);
    html = replaceMeta(html, /<meta property="og:title"[^>]*>/, 'property="og:title"', title);
    html = replaceMeta(html, /<meta property="og:description"[^>]*>/, 'property="og:description"', description);
    html = replaceMeta(html, /<meta property="og:url"[^>]*>/, 'property="og:url"', canonical);
    html = replaceMeta(html, /<meta name="twitter:title"[^>]*>/, 'name="twitter:title"', title);
    html = replaceMeta(html, /<meta name="twitter:description"[^>]*>/, 'name="twitter:description"', description);
    html = html.replace('<html lang="en"', `<html lang="en" data-site="${escapeAttribute(site.id)}"`);

    const destination = normalizedPath === '/'
      ? path.join(outputDirectory, 'index.html')
      : path.join(outputDirectory, ...normalizedPath.slice(1).split('/'), 'index.html');
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, html);
  }
} finally {
  await server.close();
}
