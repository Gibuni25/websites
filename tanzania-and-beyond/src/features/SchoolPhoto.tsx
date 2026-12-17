import { ResponsiveImage } from './ResponsiveImage';
import { isOwnerPreview } from '../build-mode';
import { schoolPublicationApproved } from '../school-media';
export function SchoolPhoto() {
  if (!isOwnerPreview && !schoolPublicationApproved) return null;
  return <figure className="home-school-photo"><ResponsiveImage src="/media/dec17-hope-school-pupils-1600.webp" srcSet="/media/dec17-hope-school-pupils-800.webp 800w, /media/dec17-hope-school-pupils-1600.webp 1600w" sizes="(max-width:640px) 100vw, 50vw" width="1600" height="1066" alt="Pupils in blue and yellow uniforms at Hope Girls and Boys School in Arusha" loading="lazy" /><figcaption>Hope Girls &amp; Boys School, Arusha, Tanzania.</figcaption></figure>;
}
