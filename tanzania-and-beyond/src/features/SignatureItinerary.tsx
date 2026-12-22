import { ResponsiveImage } from './ResponsiveImage';
import type { Language } from '../content';
import { reviewCopy } from '../review-copy';
import { signatureDocument, signatureExtension, signatureCommunity, signatureNotes } from '../signature-document';

export function SignatureItinerary({ id, language, planHref }: { id: string; language: Language; planHref: string }) {
  const content = signatureDocument[id as keyof typeof signatureDocument];
  if (!content) return null;
  const es = language === 'es';
  return <div className="signature-itinerary">
    <section aria-labelledby="signature-overview"><h2 id="signature-overview">Journey overview</h2>
      {content.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <h3>Safari route</h3><p className="signature-route">{content.route}</p>
    </section>
    <section aria-labelledby="signature-days"><h2 id="signature-days">Your day-by-day journey</h2>
      <p className="fine-print">{reviewCopy.safaris.itineraryNote}</p>
      {content.days.map((day, index) => <details className="signature-day" key={day.title} open={index === 0}>
        <summary>{day.title}</summary><div>{day.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      </details>)}
    </section>
    <section aria-labelledby="signature-highlights"><h2 id="signature-highlights">Journey highlights</h2>
      <ul className="detail-highlights">{content.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
    </section>
    <section className="signature-extension" aria-labelledby="signature-zanzibar">
      <ResponsiveImage src="/media/free-zanzibar-coast-1600.webp" alt="Indian Ocean beach in Zanzibar" width="1600" height="1067" loading="lazy" />
      <div><h2 id="signature-zanzibar">Extend Your Journey: Zanzibar Beach Escape</h2><strong>Optional extension · 3–5 days</strong><p>{signatureExtension}</p>
        <a className="button button-outline" href={planHref + (planHref.includes('?') ? '&' : '?') + 'interest=' + encodeURIComponent('Add a Zanzibar Beach Escape')}>{es ? 'Añadir Zanzíbar a mi safari' : 'Add Zanzibar to my safari'}</a>
      </div>
    </section>
    <section aria-labelledby="signature-community"><h2 id="signature-community">Travel With Purpose: Cultural &amp; Community Experiences</h2><p>{signatureCommunity}</p>
      <a className="text-button" href="https://www.friendsofmeali.org/" target="_blank" rel="noreferrer">Friends of Meali International</a>
    </section>
    <section aria-labelledby="signature-practical"><h2 id="signature-practical">Important Safari Information</h2>
      {signatureNotes.filter(note => note.title !== 'Rwanda primate trekking' || id === 'rwanda-tanzania').map(note => <details className="signature-day" key={note.title}><summary>{note.title}</summary><p>{note.description}</p></details>)}
      <p>{reviewCopy.safaris.arrangementsNote}</p>
      <a className="button button-green" href={planHref}>{es ? 'Personaliza este safari' : 'Customize This Safari'}</a>
    </section>
  </div>;
}
