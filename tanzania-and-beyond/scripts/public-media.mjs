import {readFile,readdir} from 'node:fs/promises';

// Only package media used by public pages, styles, film controls or full-size links.
// Original company files stay in source control; active full-size links are retained.
export async function collectPublicMedia(root = 'dist/client') {
  const used = new Set([
    '/media/free-safari-film.mp4', '/media/free-safari-film-mobile.mp4', '/media/free-safari-film-poster.webp',
    '/media/dec17-safari-background-1080.mp4', '/media/dec17-safari-background-720.mp4',
    '/media/tembea-safari.mp4', '/media/dec17-east-africa-wildlife-film.mp4',
  ]);
  async function scan(dir) {
    for (const entry of await readdir(dir,{withFileTypes:true})) {
      const path=dir+'/'+entry.name;
      if(entry.isDirectory()) { if(!['media','downloads'].includes(entry.name))await scan(path);continue; }
      if(!/\.(?:html|css)$/.test(path))continue;
      const content=await readFile(path,'utf8');
      for(const match of content.matchAll(/\/media\/[a-zA-Z0-9_.-]+/g))used.add(match[0]);
    }
  }
  await scan(root);return used;
}
