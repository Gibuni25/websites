import {readFile,readdir} from 'node:fs/promises';

// Only package media used by public pages, styles, film controls or full-size links.
// Original company files stay in source control; active full-size links are retained.
export async function collectPublicMedia(root = 'dist/client') {
  const used = new Set(['/media/home-safari-sequence-v2-1080.mp4', '/media/home-safari-sequence-v2-720.mp4', '/media/free-safari-film-poster.webp', '/media/home-school-pupils-full.webp']);
  async function scan(dir) {
    for (const entry of await readdir(dir,{withFileTypes:true})) {
      const path=dir+'/'+entry.name;
      if(entry.isDirectory()) { if(!['media','downloads'].includes(entry.name))await scan(path);continue; }
      if(!/\.(?:html|css)$/.test(path))continue;
      const content=await readFile(path,'utf8');
      for(const match of content.matchAll(/\/media\/[a-zA-Z0-9_.-]+/g))used.add(match[0]);
    }
  }
  await scan(root);
  const licences=JSON.parse(await readFile('MEDIA-LICENSES.json','utf8'));
  const photoSources=JSON.parse(await readFile('src/photo-viewer-sources.json','utf8'));
  for(const photo of licences.photos || []) if(used.has('/media/'+photo.file) || used.has('/media/'+photo.smallFile)) used.add(photoSources['/media/'+photo.file] || '/media/'+photo.fullFile);
  return used;
}
