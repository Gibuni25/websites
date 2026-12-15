import { briefDestinationPhotos } from './brief-media';
import { additionalDestinations, extraExperiences } from './brief-guides';
import type { Language } from './content';
import { stockDestinations, stockPhoto } from './stock-media';

export type Localized = Record<Language, string>;
const localized = (en: string, es: string): Localized => ({ en, es });

export const countries = {
  tanzania: localized('Tanzania', 'Tanzania'),
  kenya: localized('Kenya', 'Kenia'),
  rwanda: localized('Rwanda', 'Ruanda'),
  uganda: localized('Uganda', 'Uganda'),
};

export type Country = keyof typeof countries;

export type Destination = {
  id: string;
  country: Country;
  name: Localized;
  summary: Localized;
  highlights: readonly Localized[];
  source: string;
  image?: string;
};

const destinationCatalogue: readonly Destination[] = [
  {
    id: 'serengeti', country: 'tanzania', name: localized('Serengeti National Park', 'Parque Nacional del Serengeti'),
    summary: localized('Spend time on the plains and among the rocky kopjes of the Serengeti. The moving herds, resident predators and changing light reward journeys that allow time in the park.', 'Recorre las llanuras y los afloramientos rocosos del Serengeti. Las manadas en movimiento, los depredadores residentes y la luz cambiante invitan a dedicar tiempo al parque.'),
    highlights: [localized('Seasonal wildebeest migration', 'Migración estacional de ñus'), localized('Early and late game drives', 'Safaris al amanecer y al atardecer'), localized('Land of Nature Camp in Central Serengeti', 'Land of Nature Camp en el Serengeti central')],
    source: 'https://tanzaniaparks.go.tz/nationalparks', image: 'serengeti-camp-aerial.webp',
  },
  {
    id: 'ngorongoro', country: 'tanzania', name: localized('Ngorongoro Crater', 'Cráter del Ngorongoro'),
    summary: localized('Descend from the highlands to the floor of a volcanic caldera. Grassland, woodland and a soda lake make for a varied game drive in the Ngorongoro Conservation Area.', 'Desciende desde las tierras altas hasta el fondo de una caldera volcánica. Las praderas, los bosques y el lago alcalino ofrecen paisajes muy distintos durante el safari.'),
    highlights: [localized('Crater-floor game drives', 'Safaris en el fondo del cráter'), localized('Highland scenery', 'Paisajes de las tierras altas')],
    source: 'https://geopark.ncaa.go.tz/major-attractions/', image: 'destination-ngorongoro.webp',
  },
  {
    id: 'tarangire', country: 'tanzania', name: localized('Tarangire National Park', 'Parque Nacional de Tarangire'),
    summary: localized('Follow the Tarangire River through baobab country. The park is a favourite for elephant viewing, and a night at Tarangire Nature Camp keeps you inside the park.', 'Sigue el río Tarangire entre baobabs. El parque es ideal para observar elefantes, y una noche en Tarangire Nature Camp te permite alojarte dentro del parque.'),
    highlights: [localized('Elephants and baobabs', 'Elefantes y baobabs'), localized('Birdwatching', 'Observación de aves'), localized('Tarangire Nature Camp', 'Tarangire Nature Camp')],
    source: 'https://tanzaniaparks.go.tz/nationalparks', image: 'tarangire-camp-aerial.webp',
  },
  {
    id: 'lake-manyara', country: 'tanzania', name: localized('Lake Manyara', 'Lago Manyara'),
    summary: localized('Explore the lakeshore and groundwater forest below the Rift Valley escarpment. Manyara adds a different landscape and good birding to a northern Tanzania circuit.', 'Explora la orilla del lago y el bosque alimentado por manantiales bajo la escarpa del valle del Rift. Manyara añade paisajes distintos y oportunidades para observar aves al circuito del norte.'),
    highlights: [localized('Lakeshore birdlife', 'Aves de la orilla'), localized('Groundwater forest', 'Bosque de manantiales')],
    source: 'https://tanzaniaparks.go.tz/nationalparks', image: 'activity-canoe-original.webp',
  },
  {
    id: 'arusha-national-park', country: 'tanzania', name: localized('Arusha National Park', 'Parque Nacional de Arusha'),
    summary: localized('Discover forest, crater scenery and the Momella Lakes beneath Mount Meru. The park is a convenient introduction to northern Tanzania from Arusha.', 'Descubre bosques, cráteres y los lagos Momella al pie del monte Meru. El parque es una buena introducción al norte de Tanzania desde Arusha.'),
    highlights: [localized('Mount Meru scenery', 'Paisajes del monte Meru'), localized('Forest and lake habitats', 'Hábitats de bosque y lago')],
    source: 'https://tanzaniaparks.go.tz/nationalparks', image: 'arusha-mount-meru.webp',
  },
  {
    id: 'kilimanjaro', country: 'tanzania', name: localized('Mount Kilimanjaro', 'Monte Kilimanjaro'),
    summary: localized('A multi-day climb takes you from forest to alpine terrain. Route choice and acclimatization are part of planning a Kilimanjaro trek, which can be paired with a safari.', 'Una ascensión de varios días lleva del bosque al terreno alpino. La ruta y la aclimatación forman parte de la preparación de una ascensión al Kilimanjaro, que puedes combinar con un safari.'),
    highlights: [localized('Guided mountain trekking', 'Senderismo de montaña con guía'), localized('Safari extensions', 'Extensiones de safari')],
    source: 'https://www.tanzaniaparks.go.tz/nationalparks/kilimanjaro', image: 'destination-kilimanjaro.webp',
  },
  {
    id: 'zanzibar', country: 'tanzania', name: localized('Zanzibar', 'Zanzíbar'),
    summary: localized('Take time for Stone Town and the Indian Ocean. Zanzibar pairs coastal culture and beach days with the pace of a mainland safari.', 'Dedica tiempo a Stone Town y al océano Índico. Zanzíbar combina la cultura costera y los días de playa con el ritmo de un safari en el continente.'),
    highlights: [localized('Stone Town', 'Stone Town'), localized('Indian Ocean coast', 'Costa del océano Índico'), localized('Safari and beach combinations', 'Combinaciones de safari y playa')],
    source: 'https://whc.unesco.org/en/list/173/', image: 'destination-zanzibar.webp',
  },
  {
    id: 'maasai-mara', country: 'kenya', name: localized('Maasai Mara', 'Maasai Mara'),
    summary: localized('Explore open grassland and river country in southwest Kenya. The Mara can be paired with the Serengeti as part of a wider East African wildlife journey.', 'Explora las praderas y los ríos del suroeste de Kenia. El Mara se puede combinar con el Serengeti en un viaje de fauna por África Oriental.'),
    highlights: [localized('Open-country game drives', 'Safaris en terreno abierto'), localized('Seasonal migration movements', 'Desplazamientos estacionales de la migración')],
    source: 'https://magicalkenya.com/', image: 'destination-kenya.webp',
  },
  {
    id: 'amboseli', country: 'kenya', name: localized('Amboseli National Park', 'Parque Nacional de Amboseli'),
    summary: localized('Amboseli is known for elephant herds and wetlands on the Kenyan side of Kilimanjaro. On clear days the mountain provides a backdrop to drives.', 'Amboseli es conocido por sus elefantes y humedales en el lado keniano del Kilimanjaro. En los días despejados, la montaña sirve de fondo al safari.'),
    highlights: [localized('Elephant viewing', 'Observación de elefantes'), localized('Kilimanjaro views in clear weather', 'Vistas del Kilimanjaro con buen tiempo')],
    source: 'https://www.kws.go.ke/amboseli-national-park', image: 'destination-kilimanjaro.webp',
  },
  {
    id: 'volcanoes', country: 'rwanda', name: localized('Volcanoes National Park', 'Parque Nacional de los Volcanes'),
    summary: localized('Walk into the Virunga forests on a guided mountain gorilla trek. Your itinerary can combine Rwanda’s highlands with wildlife viewing in Tanzania.', 'Adéntrate en los bosques de Virunga en una caminata guiada para observar gorilas de montaña. El itinerario puede combinar las tierras altas de Ruanda con safaris en Tanzania.'),
    highlights: [localized('Mountain gorilla trekking', 'Caminatas para observar gorilas de montaña'), localized('Virunga mountain scenery', 'Paisajes de los montes Virunga')],
    source: 'https://visitrwanda.com/destinations/volcanoes-national-park/', image: 'destination-rwanda.webp',
  },
  {
    id: 'mount-kenya', country: 'kenya', name: localized('Mount Kenya', 'Monte Kenia'),
    summary: localized('Mount Kenya National Park is a UNESCO World Heritage Site. Forest, moorland and rugged alpine peaks give this part of central Kenya a different pace from a game-drive safari.', 'El Parque Nacional del Monte Kenia es Patrimonio Mundial de la UNESCO. Sus bosques, páramos y cumbres alpinas ofrecen un ritmo distinto al de un safari en vehículo.'),
    highlights: [localized('Forest and moorland walks', 'Caminatas por bosques y páramos'), localized('Guided mountain routes', 'Rutas de montaña guiadas')],
    source: 'https://whc.unesco.org/en/list/800/', image: 'destination-mount-kenya.webp',
  },
  {
    id: 'kigali', country: 'rwanda', name: localized('Kigali', 'Kigali'),
    summary: localized('Rwanda’s capital is a natural starting point for a journey into the country’s national parks. Set aside time for a city walk, local markets, galleries or the Kigali Genocide Memorial.', 'La capital de Ruanda es un punto de partida para recorrer sus parques nacionales. Reserva tiempo para caminar por la ciudad, visitar mercados y galerías o conocer el Memorial del Genocidio de Kigali.'),
    highlights: [localized('City walks and local markets', 'Paseos urbanos y mercados locales'), localized('Kigali Genocide Memorial', 'Memorial del Genocidio de Kigali')],
    source: 'https://www.kigalicity.gov.rw/', image: 'destination-kigali.webp',
  },
  {
    id: 'bwindi', country: 'uganda', name: localized('Bwindi Impenetrable National Park', 'Parque Nacional Impenetrable de Bwindi'),
    summary: localized('Bwindi’s steep, forested terrain is the setting for guided mountain gorilla treks. Trip planning takes account of permits, walking conditions and your broader route through Uganda.', 'Los bosques de laderas pronunciadas de Bwindi son el escenario de caminatas guiadas para ver gorilas de montaña. La planificación tiene en cuenta los permisos, las condiciones del sendero y tu ruta por Uganda.'),
    highlights: [localized('Guided gorilla trekking', 'Caminatas guiadas para ver gorilas'), localized('Montane rainforest', 'Bosque tropical de montaña')],
    source: 'https://ugandawildlife.org/national-parks/bwindi-impenetrable-national-park/', image: 'destination-uganda.webp',
  },
  {
    id: 'kibale', country: 'uganda', name: localized('Kibale National Park', 'Parque Nacional de Kibale'),
    summary: localized('Walk with a guide through western Uganda’s tropical forest. Kibale is a natural counterpart to Bwindi for travelers planning a primate-focused journey.', 'Recorre con guía el bosque tropical del oeste de Uganda. Kibale complementa a Bwindi en un viaje centrado en los primates.'),
    highlights: [localized('Chimpanzee tracking', 'Rastreo de chimpancés'), localized('Tropical forest walks', 'Caminatas por el bosque tropical')],
    source: 'https://ugandawildlife.org/national-parks/kibale-national-park/', image: 'destination-kibale.webp',
  },
];

export const destinations: readonly Destination[] = [...destinationCatalogue, ...additionalDestinations].map(destination => ({ ...destination,
  image: stockDestinations[destination.id] ? stockPhoto(stockDestinations[destination.id]).file : briefDestinationPhotos[destination.id]?.file || destination.image,
}));

export const activities = [
  { id: 'cooking', title: localized('Local cooking experiences', 'Experiencias de cocina local'), category: localized('Local experiences', 'Experiencias locales'), description: localized('Share a hands-on food experience with a local host and learn about ingredients and everyday cooking. Our office team can discuss suitable experiences, dietary needs and arrangements for your route.', 'Comparte una experiencia práctica con un anfitrión local y descubre ingredientes y recetas. Nuestro equipo confirma opciones, necesidades alimentarias y organización según tu ruta.') },
  { id: 'coffee', title: localized('Coffee and local traditions', 'Café y tradiciones locales'), category: localized('Local experiences', 'Experiencias locales'), description: localized('Ask about a locally hosted coffee experience, including traditional roasting and preparation where available. Your sales team will confirm the location, host and timing before adding it to your itinerary.', 'Consulta una experiencia de café con anfitriones locales, incluyendo tostado y preparación tradicional cuando esté disponible. El equipo confirma el lugar, anfitrión y horario antes de añadirla a tu viaje.') },
  { id: 'game-drives', title: localized('Guided game drives', 'Safaris guiados'), category: localized('Wildlife', 'Fauna'), description: localized('Explore in a company-owned Land Cruiser with a local guide. Plan longer drives or quieter afternoons around your pace and interests.', 'Explora en un Land Cruiser de la empresa con un guía local. Combina salidas largas y tardes tranquilas según tu ritmo e intereses.'), image: 'fleet-zebras.webp' },
  { id: 'migration', title: localized('Great Migration', 'Gran Migración'), category: localized('Wildlife', 'Fauna'), description: localized('Plan a route around the seasonal movement of the Serengeti herds. Wildlife movements depend on rain and grazing conditions.', 'Planea una ruta en torno a los movimientos estacionales de las manadas del Serengeti. Sus desplazamientos dependen de la lluvia y los pastos.'), image: 'lions-on-fallen-tree.webp' },
  { id: 'photography', title: localized('Wildlife photography', 'Fotografía de fauna'), category: localized('Wildlife', 'Fauna'), description: localized('Build in time for good light and patient observation. Tell us what you want to photograph when we design the route.', 'Reserva tiempo para aprovechar la luz y observar con paciencia. Cuéntanos qué quieres fotografiar al diseñar la ruta.') },
  { id: 'birding', title: localized('Birding', 'Observación de aves'), category: localized('Wildlife', 'Fauna'), description: localized('From lakeshores to termite mounds, East Africa has a wide range of bird habitats. Ask about a route that includes time to stop and observe.', 'África Oriental ofrece hábitats muy variados, desde orillas de lagos hasta termiteros. Pide una ruta con tiempo para detenerte y observar.'), image: 'barbets-termite-mound.webp' },
  { id: 'family', title: localized('Family safaris', 'Safaris en familia'), category: localized('Private journeys', 'Viajes privados'), description: localized('Family safari experiences: personal attention and journeys designed for different ages and interests.', 'Elige recorridos más cortos, descansos cómodos y actividades para distintas edades. Indícanos la edad de tus hijos al consultar.') },
  { id: 'primates', title: localized('Gorillas and chimpanzees', 'Gorilas y chimpancés'), category: localized('Forest trekking', 'Senderismo en el bosque'), description: localized('Plan a guided primate trek in Rwanda or Uganda. Permits, local rules and route conditions shape the final itinerary.', 'Planea una caminata guiada para ver primates en Ruanda o Uganda. Los permisos, las normas locales y las condiciones del sendero determinan el itinerario.') },
  { id: 'mountain', title: localized('Kilimanjaro trekking', 'Ascensión al Kilimanjaro'), category: localized('Mountain', 'Montaña'), description: localized('Discuss route length, training and acclimatization before adding a guided climb to your safari.', 'Habla con el equipo sobre la duración de la ruta, la preparación y la aclimatación antes de añadir una ascensión guiada al safari.') },
  { id: 'culture', title: localized('Culture and community', 'Cultura y comunidad'), category: localized('Local experiences', 'Experiencias locales'), description: localized('Explore thoughtfully arranged opportunities to learn from local communities and make time for the places between wildlife sightings.', 'Descubre oportunidades organizadas con respeto para aprender de las comunidades locales y conocer los lugares entre una observación de fauna y otra.') },
  { id: 'coast', title: localized('Zanzibar and the coast', 'Zanzíbar y la costa'), category: localized('Indian Ocean', 'Océano Índico'), description: localized('Add time in Stone Town or stay by the ocean after safari. We can design the split around how much you want to explore and unwind.', 'Añade tiempo en Stone Town o alójate frente al mar después del safari. Adaptamos el recorrido al tiempo que quieras dedicar a explorar y descansar.'), image: 'destination-zanzibar.webp' },
  { id: 'balloon', title: localized('Hot-air balloon safaris', 'Safaris en globo'), category: localized('Wildlife', 'Fauna'), description: localized('See the Serengeti plains or Tarangire from above on an early-morning flight. Ask about the operating area, weather policy and passenger requirements for your dates.', 'Contempla el Serengeti o Tarangire desde el aire en un vuelo matutino. Consulta la zona de operación, las condiciones climáticas y los requisitos de pasajeros para tus fechas.') },
  { id: 'walking', title: localized('Guided walking safaris', 'Safaris a pie con guía'), category: localized('Wildlife', 'Fauna'), description: localized('Look for tracks and notice smaller wildlife at walking pace. Selected parks offer guided routes with a ranger. Ask about age limits and walking conditions.', 'Observa huellas y fauna pequeña a pie. Algunos parques ofrecen recorridos acompañados por un guardaparques. Consulta las edades permitidas y las condiciones del sendero.') },
  { id: 'night-drives', title: localized('Night game drives', 'Safaris nocturnos'), category: localized('Wildlife', 'Fauna'), description: localized('Explore after dark in designated parks such as Lake Manyara. Routes depend on park rules and operator availability.', 'Explora después del anochecer en parques autorizados como el lago Manyara. Las rutas dependen de las normas del parque y de la disponibilidad del operador.') },
  { id: 'canopy', title: localized('Lake Manyara canopy walk', 'Pasarela de copas en Manyara'), category: localized('Forest trekking', 'Senderismo en el bosque'), description: localized('Walk on elevated bridges through part of the forest canopy. Ask about current operating conditions and mobility requirements.', 'Cruza puentes elevados entre las copas del bosque. Consulta las condiciones de apertura y los requisitos de movilidad.') },
  { id: 'zanzibar-experiences', title: localized('Zanzibar', 'Zanzíbar'), category: localized('Indian Ocean', 'Océano Índico'), description: localized('Explore the lanes and harbourfront of this UNESCO World Heritage Site and learn about its Swahili trading history.', 'Recorre las callejuelas y el puerto de este lugar Patrimonio Mundial y aprende sobre su historia comercial suajili.'), additionalDescriptions: [localized('Visit a working farm to see how the island’s spices grow and learn how they are used in local food.', 'Visita una granja en funcionamiento para conocer el cultivo de especias y su uso en la gastronomía local.'), localized('Ask about a guided reef outing, suited to your experience and swimming ability. Sea conditions and local marine rules shape the route.', 'Pregunta por una salida guiada al arrecife según tu experiencia y nivel de natación. La ruta depende de las condiciones del mar y de las normas locales.')] },
  { id: 'jozani', title: localized('Jozani Forest', 'Bosque de Jozani'), category: localized('Forest trekking', 'Senderismo en el bosque'), description: localized('Explore forest and mangrove habitat in Jozani–Chwaka Bay National Park. Its wildlife includes the Zanzibar red colobus.', 'Explora bosques y manglares del Parque Nacional de la Bahía de Jozani–Chwaka, hogar del colobo rojo de Zanzíbar.') },
  ...extraExperiences,
] as const;

export const discoverCopy = {
  en: {
    discover: 'Discover East Africa', destinations: 'Destinations', stays: 'Where to Stay', activities: 'Experiences',
    travel: 'Travel Information', about: 'About Us', fleet: 'Our safari vehicles', responsible: 'Responsible Travel',
    advisors: 'Travel Advisors', contact: 'Contact', featured: 'Start exploring', explore: 'Explore',
    discoverIntro: 'Find the parks, landscapes, camps and experiences that will shape your journey.',
    destinationsIntro: 'Explore the parks, mountains and coast of Tanzania and the places we visit in Kenya, Rwanda and Uganda.',
    activitiesIntro: 'Spend more time with the wildlife and experiences that brought you here. We can shape a route around what interests you.',
    destinationSource: 'Destination information', highlights: 'What to explore', allDestinations: 'All destinations', allCountries: 'All countries',
    planHere: 'Plan a trip here', askActivity: 'Ask about this experience',
  },
  es: {
    discover: 'Descubre África Oriental', destinations: 'Destinos', stays: 'Dónde alojarse', activities: 'Experiencias',
    travel: 'Información de viaje', about: 'Quiénes somos', fleet: 'Nuestros vehículos de safari', responsible: 'Viajes responsables',
    advisors: 'Agentes de viajes', contact: 'Contacto', featured: 'Empieza a explorar', explore: 'Explorar',
    discoverIntro: 'Encuentra los parques, paisajes, campamentos y experiencias que darán forma a tu viaje.',
    destinationsIntro: 'Explora los parques, montañas y costas de Tanzania y los lugares que visitamos en Kenia, Ruanda y Uganda.',
    activitiesIntro: 'Dedica más tiempo a la fauna y a las experiencias que te trajeron hasta aquí. Podemos diseñar una ruta según tus intereses.',
    destinationSource: 'Información del destino', highlights: 'Qué explorar', allDestinations: 'Todos los destinos', allCountries: 'Todos los países',
    planHere: 'Planea un viaje aquí', askActivity: 'Pregunta por esta experiencia',
  },
};
