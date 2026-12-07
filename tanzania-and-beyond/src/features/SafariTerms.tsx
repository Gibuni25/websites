import type { Language } from '../content';
import { reviewCopy } from '../review-copy';

export function SafariTerms({ language }: { language: Language }) {
  return <div className="safari-customisation">
    <p>{reviewCopy.safaris.specialists}</p>
  </div>;
}
