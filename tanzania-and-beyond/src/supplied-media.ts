import type { Language } from './content';
import { stockPhoto } from './stock-media';

type Photo = { file: string; alt: Record<Language, string>; position?: string };
const photo = (name: string, en: string, es: string, position = '50% 50%'): Photo => ({ file: `guest-${name}-1600.webp`, alt: { en, es }, position });
export const activityPhotos: Record<string, Photo> = {
  'zanzibar-experiences': stockPhoto('stone-town-walk'),
  mountain: stockPhoto('kilimanjaro-clear'), coast: stockPhoto('zanzibar-coast'),
  'stone-town': stockPhoto('stone-town-walk'), 'spice-farms': stockPhoto('fresh-nutmeg'),
  snorkelling: stockPhoto('zanzibar-snorkelling'), jozani: stockPhoto('jozani-colobus'),
  primates: stockPhoto('young-gorilla'),
  'game-drives': stockPhoto('safari-roof-guests'),
  migration: photo('migration-herds', 'Large wildebeest herds gathering along a river', 'Grandes manadas de ñus junto a un río'),
  photography: stockPhoto('cheetah-family-kenya'),
  birding: photo('crowned-crane', 'Crowned crane in green grass', 'Grulla coronada entre la hierba'),
  family: photo('family-wildlife', 'A safari guest watching hippos from a viewing area', 'Una visitante observa hipopótamos desde un mirador'),
  culture: photo('cultural-visit', 'Local guide sharing knowledge with safari guests', 'Un guía local comparte conocimientos con visitantes'),
  balloon: photo('balloon-flight', 'Hot-air balloon floating above the safari landscape', 'Globo sobre el paisaje de safari'),
  walking: photo('guided-walk', 'Guide and guest walking through open bush country', 'Guía y visitante caminan por la naturaleza', '50% 60%'),
  cooking: photo('local-cooking', 'Guests preparing food with a local host', 'Visitantes preparan comida con un anfitrión local'),
  coffee: photo('coffee-roasting', 'Coffee beans roasting over an open fire', 'Granos de café tostándose al fuego', '50% 35%'),
};

export const journeyPhotos: Record<string, Photo> = {
  'tanzania-classic': stockPhoto('lion-cubs'),
  'great-migration': photo('river-crossing', 'Wildebeest crossing a flowing river', 'Ñus cruzando un río'),
  'tanzania-family': stockPhoto('elephant-family'),
  'kenya-tanzania': stockPhoto('amboseli-elephants'),
  'rwanda-tanzania': stockPhoto('young-gorilla'),
  'uganda-primates': stockPhoto('kibale-chimpanzee-close'),
  'safari-zanzibar': stockPhoto('zanzibar-coast'), 'kilimanjaro-wildlife': stockPhoto('kilimanjaro-clear'),
  'photography-safari': activityPhotos.photography,
};

export const safariGallery = [
  stockPhoto('cheetah-mother-cubs'), stockPhoto('ngorongoro-young-lions'), stockPhoto('amboseli-elephants'),
  stockPhoto('bwindi-gorilla'), stockPhoto('lioness-cub'), stockPhoto('kibale-chimpanzee-close'),
];

export function mediaSources(file: string, sizes = '(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 33vw') {
  const sourceWidth = file.includes('crowned-crane') ? 1080 : 1600;
  return { src: '/media/' + file, ...((file.startsWith('guest-') || file.startsWith('free-')) && file.endsWith('-1600.webp') ? {
    srcSet: `/media/${file.replace('-1600.webp', '-800.webp')} 800w, /media/${file} ${sourceWidth}w`, sizes,
  } : {}) };
}
