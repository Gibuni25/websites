import { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { Modal } from '../layout/Modal';
import photoSources from '../photo-viewer-sources.json';
import { stockMedia } from '../stock-media-data';

type Photo = {src:string; preview:string; alt:string; left:number; top:number};
export function fullPhotoSource(image: HTMLImageElement) {
  const source=image.getAttribute('src') || '';
  if(source.includes('dec17-hope-school-pupils'))return '/media/home-school-pupils-full.webp';
  const record=stockMedia.find(item=>source==='/media/'+item.file || source==='/media/'+item.smallFile);
  return record ? (photoSources as Record<string,string>)['/media/'+record.file] || '/media/'+record.fullFile : source;
}
export function PhotoPreview({enabled,closeLabel,onOpenChange}:{enabled:boolean;closeLabel:string;onOpenChange:(open:boolean)=>void}) {
  const [hover,setHover]=useState<Photo|null>(null);
  const [opened,setOpened]=useState<Photo|null>(null);
  const panel=useRef<HTMLDivElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const current=useRef<HTMLImageElement|null>(null);
  useEffect(()=>{
    if(!enabled){setHover(null);return;}
    const select=(image:HTMLImageElement):Photo=>{
      const rect=image.getBoundingClientRect();
      const width=Math.min(440,window.innerWidth-24),height=Math.min(340,window.innerHeight-24);
      return {src:fullPhotoSource(image),preview:image.getAttribute('src') || fullPhotoSource(image),alt:image.alt,left:Math.max(12,Math.min(rect.right+12,window.innerWidth-width-12)),top:Math.max(12,Math.min(rect.top,window.innerHeight-height-12))};
    };
    const eligible=(target:EventTarget|null)=>{
      const image=target instanceof HTMLImageElement ? target : target instanceof Element ? target.closest('a[href^="/media/"]')?.querySelector('img') : null;
      return image instanceof HTMLImageElement && image.closest('main') && !image.closest('.hero,.membership-logos,.brand,button') && !/(?:membership-|wordmark|poster)/.test(image.getAttribute('src')||'') ? image : null;
    };
    const over=(event:PointerEvent)=>{
      if(event.pointerType==='touch'||!window.matchMedia('(hover: hover)').matches)return;
      const image=eligible(event.target);if(!image||current.current===image)return;
      clearTimeout(timer.current);current.current=image;
      timer.current=setTimeout(()=>setHover(select(image)),180);
    };
    const out=(event:PointerEvent)=>{
      if(event.relatedTarget instanceof Node && panel.current?.contains(event.relatedTarget))return;
      if(event.target instanceof Node && panel.current?.contains(event.target))return;
      clearTimeout(timer.current);timer.current=setTimeout(()=>{setHover(null);current.current=null;},140);
    };
    const click=(event:MouseEvent)=>{
      const image=eligible(event.target);if(!image)return;
      const link=image.closest('a');
      if(window.matchMedia('(pointer: coarse)').matches || link?.getAttribute('href')?.startsWith('/media/')){
        event.preventDefault();event.stopPropagation();setHover(null);setOpened(select(image));onOpenChange(true);
      }
    };
    const clear=()=>{clearTimeout(timer.current);setHover(null);current.current=null;};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')clear();};
    document.addEventListener('pointerover',over);document.addEventListener('pointerout',out);document.addEventListener('click',click,true);document.addEventListener('keydown',escape);window.addEventListener('scroll',clear,true);
    return()=>{clearTimeout(timer.current);document.removeEventListener('pointerover',over);document.removeEventListener('pointerout',out);document.removeEventListener('click',click,true);document.removeEventListener('keydown',escape);window.removeEventListener('scroll',clear,true);};
  },[enabled,onOpenChange]);
  return <>{enabled && hover && !opened && <div ref={panel} className="photo-hover-preview" style={{left:hover.left,top:hover.top}} onPointerEnter={()=>clearTimeout(timer.current)} onPointerLeave={()=>{setHover(null);current.current=null;}}><button type="button" aria-label={hover.alt} onClick={()=>{setOpened(hover);setHover(null);onOpenChange(true);}}><img src={hover.preview} alt={hover.alt} decoding="async" /><Maximize2 aria-hidden="true" size={20} /></button><p>{hover.alt}</p></div>}
    {opened && <Modal className="full-photo-dialog" title={opened.alt} closeLabel={closeLabel} onClose={()=>{setOpened(null);onOpenChange(false);}}><img src={opened.src} alt={opened.alt} decoding="async" /><p>{opened.alt}</p></Modal>}
  </>;
}
