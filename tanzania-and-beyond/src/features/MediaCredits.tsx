import type { Language } from '../content';
import { destinations } from '../discover-data';
import { extraActivityPhotos } from '../extra-activity-photos';
import { reviewCopy } from '../review-copy';

type CommonsCredit = {
  author: string;
  file: string;
  license: 'by' | 'by-sa';
  version: string;
};

const sceneCredits: Readonly<Record<string, CommonsCredit>> = {
  kibale: { author: 'Giles Laurent', file: '013_Alpha_male_chimpanzee_at_Kibale_forest_National_Park_Photo_by_Giles_Laurent.jpg', license: 'by-sa', version: '4.0' },
  'mount-kenya': { author: 'Chris 73, Mehmet Karatay', file: 'Batian_and_Nelion_in_the_background_cropped.JPG', license: 'by-sa', version: '3.0' },
  kigali: { author: 'Nikiwatanze', file: 'Kigali_business_centre.jpg', license: 'by-sa', version: '4.0' },
  zanzibar: { author: 'Yoni Lerner', file: 'Zazibar%2C_kendwa_beach_%288300433141%29.jpg', license: 'by', version: '2.0' },
  'maasai-mara': { author: 'Daniel Case', file: 'Wildebeest_herd_on_hillside,_Maasai_Mara,_Kenya.jpg', license: 'by-sa', version: '4.0' },
  kilimanjaro: { author: 'Ninaras', file: 'Amboseli_National_Park_and_Mt._Kilimanjaro.jpg', license: 'by', version: '4.0' },
  ngorongoro: { author: 'Zenith4237', file: 'Panorama_of_Ngorongoro_Crater.jpg', license: 'by-sa', version: '4.0' },
  volcanoes: { author: 'Maxime Ishmax', file: 'Mountain_Gorilla_in_Volcanoes_Park%2C_Rwanda.jpg', license: 'by-sa', version: '4.0' },
  bwindi: { author: 'Giles Laurent', file: '063_Mist_rising_from_the_Bwindi_Impenetrable_Forest_National_Park_Photo_by_Giles_Laurent.jpg', license: 'by-sa', version: '4.0' },
};

const filmCredits = [
  { subject: 'Ngorongoro', author: 'Eric Kilby', file: 'Elephants_Grazing_in_Ngorongoro.webm', license: 'by-sa', version: '2.0' },
  { subject: 'Grumeti River', author: 'Bettina May', file: 'Wildebeests_at_Grumeti_River.webm', license: 'by', version: '3.0' },
  { subject: 'Serengeti', author: 'Bettina May', file: 'Lion_cubs_(Panthera_leo).webm', license: 'by', version: '3.0' },
] as const;

const labels = {
  en: { title: 'Photo and film credits', photos: 'Photographs resized for the website.', video: 'Film clips shortened, resized and muted.', edited: 'Edited films', portrait: 'Lucas John Mhina portrait', meru: 'Afternoon view of Mount Meru in Arusha' },
  es: { title: 'Créditos de fotos y vídeos', photos: 'Fotografías redimensionadas para la web.', video: 'Vídeos acortados, redimensionados y silenciados.', edited: 'Vídeos editados', portrait: 'Retrato de Lucas John Mhina', meru: 'Vista del monte Meru en Arusha' },
};

function Attribution({ subject, credit }: { subject: string; credit: CommonsCredit }) {
  return <li>{subject} · <a href={'https://commons.wikimedia.org/wiki/File:' + credit.file}>{credit.author} · Wikimedia Commons</a>
    {' · '}<a href={`https://creativecommons.org/licenses/${credit.license}/${credit.version}/`}>CC {credit.license.toUpperCase()} {credit.version}</a>
  </li>;
}

export function MediaCredits({ language, expanded = false }: { language: Language; expanded?: boolean }) {
  const copy = labels[language];
  if (!expanded) return null;
  return <details className="container media-credits" id="media-credits" open={expanded}>
    <summary>{copy.title}</summary>
    <p>{reviewCopy.media.licensing}</p>
    <h2>{reviewCopy.media.archive}</h2>
    <p>{copy.photos}</p>
    <ul>
      {extraActivityPhotos.map(photo => <li key={photo.id}><a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(photo.title)}>{photo.title} · {photo.author}</a>{' · '}<a href={photo.licenseUrl}>{photo.license}</a> · Resized for web</li>)}
      {destinations.map(destination => {
        const credit = sceneCredits[destination.id];
        return credit && <Attribution key={destination.id} subject={destination.name[language]} credit={credit} />;
      })}
      <Attribution subject={copy.meru} credit={{ author: 'KaizaDee', file: 'Afternoon_view_of_Mount_Meru_in_Arusha.jpg', license: 'by-sa', version: '4.0' }} />
      <Attribution subject="Kilimanjaro International Airport" credit={{ author: 'Jonathan Gill', file: 'Kilimanjaro_Airport.jpg', license: 'by', version: '2.0' }} />
      <Attribution subject="Serengeti plains" credit={{ author: 'Bjørn Christian Tørrissen', file: 'Serengeti-Landscape-2012.JPG', license: 'by-sa', version: '3.0' }} />
      <Attribution subject="Tarangire river landscape" credit={{ author: 'xorge', file: 'Tarangine_%2862%29.jpg', license: 'by-sa', version: '2.0' }} />
      <Attribution subject="Bwindi forest" credit={{ author: 'tajai', file: 'Bwindi_mountains.jpg', license: 'by', version: '2.0' }} />
      <Attribution subject="Volcanoes National Park gorilla" credit={{ author: 'Emmanuelkwizera', file: 'Mountain_gorilla_from_Susa_Group_in_Karisimbi_thicket_of_Volcanoes_National_Park_in_Rwanda._Emmanuel_Kwizera.jpg', license: 'by-sa', version: '4.0' }} />
      {isOwnerPreview && <li>{copy.portrait} · <a href="https://manateeaudubon.org/event/lucas-mhina-tanzania-event/">Manatee County Audubon Society</a></li>}
    </ul>
    <p>{copy.video} {copy.edited} · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a></p>
    <ul>{filmCredits.map(credit => <Attribution key={credit.file} subject={credit.subject} credit={credit} />)}</ul>
  </details>;
}
import { isOwnerPreview } from '../build-mode';
