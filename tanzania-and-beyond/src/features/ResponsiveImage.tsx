import type { ImgHTMLAttributes } from 'react';
import { responsivePhotos } from '../responsive-photos';

export function ResponsiveImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const photo = props.src ? responsivePhotos[props.src] : undefined;
  const wide = /hero-image|backdrop|company-photo-wide|itinerary-image|experience-hero|travel-airport/.test(props.className || '');
  return <img {...props} decoding={props.decoding || 'async'} srcSet={props.srcSet || photo}
    sizes={props.sizes || (photo ? wide ? '100vw' : '(max-width: 640px) 100vw, 50vw' : undefined)} />;
}
