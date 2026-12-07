import type { Language } from './content';

export type CampId = 'land-of-nature-camp' | 'tarangire-nature-camp';
type Photo = { src: string; width: number; height: number };

export type Camp = {
  id: CampId;
  name: string;
  photo: Photo;
  copy: Record<Language, { location: string; alt: string; summary: string; experience: string }>;
};

export const camps: readonly Camp[] = [
  {
    id: 'land-of-nature-camp',
    name: 'Land of Nature Camp',
    photo: { src: '/media/serengeti-camp-aerial.webp', width: 1350, height: 760 },
    copy: {
      en: {
        location: 'Central Serengeti',
        alt: 'Aerial view of Land of Nature Camp in the Serengeti, with tents along a river.',
        summary: "Experience the Serengeti from an authentic tented camp surrounded by the African wilderness.",
        experience: "Comfortable accommodation and warm Tanzanian hospitality provide a welcoming retreat after a day of wildlife exploration.",
      },
      es: {
        location: 'Serengeti central',
        alt: 'Vista aérea de Land of Nature Camp en el Serengeti, con tiendas junto a un río.',
        summary: 'Un campamento de tiendas rodeado de naturaleza en el Serengeti central.',
        experience: 'Explora el Serengeti durante el día con tu guía y vuelve al campamento para descansar en tu tienda y disfrutar de la hospitalidad tanzana.',
      },
    },
  },
  {
    id: 'tarangire-nature-camp',
    name: 'Tarangire Nature Camp',
    photo: { src: '/media/tarangire-camp-aerial.webp', width: 1350, height: 760 },
    copy: {
      en: {
        location: 'Tarangire National Park',
        alt: 'Aerial view over the Tarangire landscape at sunset.',
        summary: "Stay inside Tarangire National Park and discover its iconic baobabs, elephant herds and diverse wildlife.",
        experience: "The camp offers an authentic safari atmosphere and a convenient base for exploring the park. Night game drives can be arranged subject to availability and park requirements.",
      },
      es: {
        location: 'Parque Nacional de Tarangire',
        alt: 'Vista aérea del paisaje de Tarangire al atardecer.',
        summary: 'Un campamento dentro del Parque Nacional de Tarangire, entre paisajes de baobabs y en territorio de elefantes.',
        experience: 'Alójate dentro del parque y recorre sus paisajes de baobabs en salidas guiadas para observar la fauna. Se pueden organizar safaris nocturnos según la disponibilidad y la normativa del parque.',
      },
    },
  },
];

export function findCamp(id: string) {
  return camps.find(camp => camp.id === id);
}

export function getCampPath(id: CampId) {
  return `/stays/${id}`;
}
