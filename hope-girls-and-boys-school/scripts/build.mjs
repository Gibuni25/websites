import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = join(projectRoot, 'dist');
const requiredFiles = ['index.html', 'app.js', 'content-pages.js', 'institutional-pages.js', 'styles.css'];

for (const file of requiredFiles) {
  await stat(join(projectRoot, file));
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
for (const file of requiredFiles) {
  if (file === 'index.html') {
    const source = await readFile(join(projectRoot, file), 'utf8');
    const publicLaunchApproved = process.env.HOPE_PUBLIC_SITE_LAUNCH === 'true' && process.env.VERCEL_ENV === 'production';
    const robotsContent = publicLaunchApproved ? 'index, follow' : 'noindex, nofollow';
    const builtHtml = source.replace(/<meta name="robots" content="[^"]+">/, `<meta name="robots" content="${robotsContent}">`);
    await writeFile(join(outputDirectory, file), builtHtml);
    await writeFile(join(outputDirectory, 'robots.txt'), publicLaunchApproved ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n');
  } else {
    await cp(join(projectRoot, file), join(outputDirectory, file));
  }
}
await cp(join(projectRoot, 'assets'), join(outputDirectory, 'assets'), { recursive: true });
console.log(`Prepared ${requiredFiles.length} site files and ${ (await readdir(join(projectRoot, 'assets'))).length } asset entries in dist.`);

