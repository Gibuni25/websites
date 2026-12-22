import type { Localized } from './discover-data';

export type JourneyStyle = 'wildlife' | 'family' | 'coast' | 'trekking';
export const journeyStyles = ['wildlife', 'family', 'coast', 'trekking'] as const;

type Journey = {
  id: string;
  style: JourneyStyle;
  days: string;
  name: Localized;
  idea: Localized;
  destinations: readonly string[];
  image?: string;
};

export const journeys = [
  {
    id: 'tanzania-classic', style: 'wildlife', days: '11',
    name: { en: 'Tanzania Up Close: Wildlife, Culture & the Great Migration', es: 'Tanzania de cerca: fauna, cultura y la Gran Migración' },
    idea: { en: 'Explore Arusha National Park, Tarangire’s elephants, Maasai culture, Ngorongoro Crater, and the legendary Serengeti. Your safari is tailored to seasonal wildlife movements.', es: 'Descubre Arusha, los elefantes de Tarangire, la cultura masái, Ngorongoro y el Serengeti, con una ruta adaptada a la temporada.' },
    destinations: ['arusha-national-park', 'tarangire', 'ngorongoro', 'serengeti'], image: 'serengeti-plains.jpg',
  },
  {
    id: 'great-migration', style: 'wildlife', days: '10–12',
    name: { en: 'The Great Migration Safari', es: 'The Great Migration Safari' },
    idea: { en: "Seasonal Serengeti wildlife", es: 'Explora la zona del Serengeti más apropiada para la temporada, con flexibilidad para adaptarte a los movimientos de la fauna.' },
    destinations: ['serengeti'], image: 'serengeti-camp-aerial.webp',
  },
  {
    id: 'tanzania-family', style: 'family', days: '10–12',
    name: { en: 'Tanzania Family Adventure', es: 'Aventura familiar en Tanzania' },
    idea: { en: "Wildlife and cultural experiences", es: 'Combina días de safari con experiencias culturales y adapta el ritmo a viajeros de distintas edades.' },
    destinations: ['tarangire', 'ngorongoro', 'serengeti'],
  },
  {
    id: 'luxury-tanzania', style: 'wildlife', days: '10–12',
    name: { en: 'Luxury Tanzania Safari', es: 'Safari de lujo por Tanzania' },
    idea: { en: "Private guiding and premium stays", es: 'Diseña un viaje privado en torno a tus intereses, con guía exclusivo y una selección de alojamientos de categoría superior.' },
    destinations: ['serengeti', 'ngorongoro', 'tarangire'], image: 'safari-tent-interior.webp',
  },
  {
    id: 'safari-zanzibar', style: 'coast', days: '12–14',
    name: { en: 'Tanzania Safari & Zanzibar Escape', es: 'Tanzania Safari & Zanzibar Escape' },
    idea: { en: "Wildlife and beach", es: 'Descubre la fauna del norte de Tanzania y después dedica tiempo a la historia de Stone Town y a la costa del océano Índico.' },
    destinations: ['tarangire', 'ngorongoro', 'zanzibar'], image: 'free-zanzibar-coast-1600.webp',
  },
  {
    id: 'kenya-tanzania', style: 'wildlife', days: '15',
    name: { en: 'Kenya & Tanzania: The Ultimate East African Safari', es: 'Kenia y Tanzania: el gran safari de África Oriental' },
    idea: { en: 'From Samburu and Ol Pejeta to Amboseli, Tarangire, Ngorongoro, and the Serengeti, discover two countries through wildlife, conservation, and cultural encounters.', es: 'Desde Samburu y Ol Pejeta hasta Amboseli, Tarangire, Ngorongoro y el Serengeti: fauna, conservación y cultura en dos países.' },
    destinations: ['samburu', 'ol-pejeta', 'amboseli', 'tarangire', 'ngorongoro', 'serengeti'], image: 'free-amboseli-elephants-1600.webp',
  },
  {
    id: 'rwanda-tanzania', style: 'trekking', days: '15',
    name: { en: 'Rwanda & Tanzania: Gorillas, Golden Monkeys & the Serengeti', es: 'Ruanda y Tanzania: gorilas, monos dorados y Serengeti' },
    idea: { en: 'Combine remarkable gorilla and golden monkey trekking in Rwanda with the great wildlife destinations of northern Tanzania and four nights in the Serengeti.', es: 'Combina gorilas y monos dorados en Ruanda con el norte de Tanzania y cuatro noches en el Serengeti.' },
    destinations: ['kigali', 'volcanoes', 'arusha-national-park', 'tarangire', 'ngorongoro', 'serengeti'], image: 'free-young-gorilla-1600.webp',
  },
  {
    id: 'uganda-primates', style: 'trekking', days: '8–10',
    name: { en: 'Uganda Gorilla & Chimpanzee Adventure', es: 'Uganda Gorilla & Chimpanzee Adventure' },
    idea: { en: 'Gorilla trekking in Bwindi and chimpanzee trekking in Kibale. Permits and availability are confirmed with your itinerary.', es: 'Senderismo para observar gorilas en Bwindi y chimpancés en Kibale. Los permisos y la disponibilidad se confirman con tu itinerario.' },
    destinations: ['bwindi', 'kibale'],
  },
  {
    id: 'kilimanjaro-wildlife', style: 'trekking', days: '12–15',
    name: { en: 'Kilimanjaro & Wildlife Adventure', es: 'Kilimanjaro & Wildlife Adventure' },
    idea: { en: "Mountain and safari", es: 'Combina una ascensión guiada de varios días al Kilimanjaro con safaris en los parques del norte.' },
    destinations: ['kilimanjaro', 'tarangire'],
  },
  {
    id: 'photography-safari', style: 'wildlife', days: '10–14',
    name: { en: 'East Africa Wildlife Photography Safari', es: 'East Africa Wildlife Photography Safari' },
    idea: { en: "Wildlife and flexible game drives", es: 'Viaja con salidas flexibles, tiempo para aprovechar los cambios de luz y un guía que comprenda lo que quieres fotografiar.' },
    destinations: ['serengeti', 'tarangire'], image: 'barbets-termite-mound.webp',
  },
] satisfies readonly Journey[];

export type SignatureJourney = (typeof journeys)[number];

export function findJourney(id: string | null): SignatureJourney | undefined {
  const previous: Record<string, string> = {
    'serengeti-classic': 'tanzania-classic',
    'elephants-crater': 'tanzania-classic',
    'bush-beach': 'safari-zanzibar',
  };
  return id ? journeys.find(journey => journey.id === (previous[id] ?? id)) : undefined;
}

export const journeyCopy = {
  en: {
    title: 'Safari experiences', intro: 'Discover East Africa through extraordinary wildlife encounters, breathtaking landscapes, authentic cultural experiences, and meaningful connections with local communities. With over 25 years of safari guiding experience, Tanzania & Beyond creates privately guided, customizable journeys through Tanzania, Kenya, Rwanda and Uganda.',
    featured: 'East Africa Safari Highlights', all: 'All journeys', wildlife: 'Wildlife', family: 'Family', coast: 'Safari & beach', trekking: 'Trekking',
    view: 'Explore this journey', enquire: 'Customize This Safari', onThisJourney: 'Places to explore', back: 'All safari journeys',
    note: 'These journey ideas are a starting point. We confirm your route, dates, accommodation and pricing when we prepare your proposal.',
  },
  es: {
    title: 'Viajes de safari', intro: 'Explora ideas para safaris privados y en grupos pequeños por África Oriental.',
    featured: 'Safaris destacados de África Oriental', all: 'Todos los viajes', wildlife: 'Fauna', family: 'Familia', coast: 'Safari y playa', trekking: 'Senderismo',
    view: 'Explorar este viaje', enquire: 'Personaliza este safari', onThisJourney: 'Lugares para explorar', back: 'Todos los safaris',
    note: 'Estas ideas son un punto de partida. Te confirmaremos la ruta, las fechas, el alojamiento y el precio al preparar tu propuesta.',
  },
};
