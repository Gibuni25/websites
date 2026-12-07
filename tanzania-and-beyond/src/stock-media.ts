import { stockMedia } from './stock-media-data';

export function stockPhoto(id: string, position?: string) {
  const record = stockMedia.find(item => item.id === id);
  if (!record || record.attributionRequired) throw new Error('Invalid stock media selection: ' + id);
  return { file: record.file, fullFile: record.fullFile, smallFile: record.smallFile,
    width: record.originalWidth, height: record.originalHeight,
    position: position ?? ({ 'maasai-mara-cheetah': '50% 65%', 'mount-kenya-clear': '50% 48%', 'mount-meru': '50% 25%', 'jozani-colobus': '50% 40%', 'ngorongoro-rhino': '50% 75%' } as Record<string, string>)[id] ?? '50% 50%',
    alt: id === 'mount-kenya-clear' ? { en: 'Mount Kenya', es: 'Monte Kenia' } : id === 'kilimanjaro-clear' ? { en: 'Mount Kilimanjaro', es: 'Monte Kilimanjaro' } : { en: record.description, es: record.description },
  };
}
export const stockDestinations: Record<string, string> = {
  serengeti: 'lioness-cub', ngorongoro: 'ngorongoro-rhino', tarangire: 'tarangire-elephant',
  'maasai-mara': 'maasai-mara-cheetah', amboseli: 'amboseli-elephants', volcanoes: 'young-gorilla',
  bwindi: 'bwindi-gorilla', kibale: 'kibale-chimpanzee-close',
  'lake-manyara': 'manyara-zebras', 'arusha-national-park': 'mount-meru',
  kilimanjaro: 'kilimanjaro-clear', 'mount-kenya': 'mount-kenya-clear', kigali: 'kigali-city', zanzibar: 'zanzibar-coast',
};
