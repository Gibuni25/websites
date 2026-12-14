import type { Language } from './content';

export const businessContact = {
  brand: 'Tanzania & Beyond',
  legalName: 'Carnivores Safaris Ltd',
  email: 'info@tanzaniaandbeyond.com',
  website: 'tanzaniaandbeyond.com',
  address: 'Milimani Street, near Hope Girls and Boys School, Dodoma Road, Arusha, Tanzania',
  phones: [
    { label: '+255 784 360 721', href: 'tel:+255784360721' },
    { label: '+255 767 360 721', href: 'tel:+255767360721' },
  ],
} as const;

export const businessEmailHref = 'mailto:' + businessContact.email;
export const advisorEmailHref = businessEmailHref + '?subject=' + encodeURIComponent('Travel advisor enquiry');

export const companyPeople = {
  founder: 'Lucas John Mhina',
  operations: 'Nafisa Akida',
} as const;

export const companyPhotos = {
  founder: { src: '/media/lucas-john-mhina-portrait.webp', width: 342, height: 342 },
  fleet: { src: '/media/fleet-december-img-8170-1600.webp', width: 1600, height: 1067 },
  fleetWildlife: { src: '/media/fleet-zebras.webp', width: 850, height: 1133 },
  operations: { src: '/media/nafisa-akida.webp', width: 667, height: 1000 },
  school: { src: '/media/hope-girls-boys-school.webp', width: 1380, height: 920 },
} as const;

type Intro = { eyebrow: string; title: string; description: string };
type Detail = { title: string; description: string };

type CompanyCopy = {
  about: Intro & {
    story: Detail; mission: Detail; vision: Detail; team: string; founderRole: string;
    founderBio: string; founderAlt: string; operationsRole: string; operationsAlt: string; operationsBio: string; fleetLink: string;
  };
  fleet: Intro & {
    photoAlt: string; wildlifeAlt: string; design: string; features: readonly Detail[];
  };
  responsible: Intro & { education: Detail & { photoAlt: string; photoCaption: string }; guest: Detail };
  advisors: Intro & { partnership: Detail; topics: readonly string[]; contact: Detail; emailAction: string };
  contact: Intro & {
    office: string; address: string; email: string; phone: string; sendDetails: Detail;
  };
};

export const companyCopy: Record<Language, CompanyCopy> = {
  en: {
    about: {
      eyebrow: 'ABOUT TANZANIA & BEYOND',
      title: 'Born in Tanzania. Inspired by Africa.',
      description: 'Tanzania & Beyond is the trading name of Carnivores Safaris Ltd, a proudly Tanzanian-owned safari company offering exceptional, tailor-made journeys across Tanzania, Kenya, Rwanda, and Uganda.',
      story: {
        title: 'A new name. The same trusted experience.',
        description: 'Come as our guest. Leave as our friend.',
      },
      mission: {
        title: 'Mission',
        description: "To create authentic, personalized East African journeys that connect travelers with wildlife, nature and local communities while delivering excellent service and supporting responsible tourism.",
      },
      vision: {
        title: 'Vision',
        description: "To become one of East Africa’s most trusted locally owned safari companies, recognized for exceptional guiding, personal service and meaningful contributions to communities and conservation.",
      },
      team: 'Meet the team',
      founderRole: "Founder & Managing Director",
      founderAlt: 'Portrait of Lucas John Mhina',
      founderBio: "Born and raised in Arusha, Tanzania, Lucas has over 25 years of experience guiding and leading travelers in Tanzania, Kenya and Rwanda. He holds a bachelor’s degree in hospitality and tourism management from the UK and a diploma in tourism and tour guiding from Kenya. He also received training in tour leading, guiding and first aid in South Africa.\n\nLucas founded Carnivores Safaris Ltd and owns Land of Nature Safari Camp in Serengeti. His passion for ecology, culture and sharing the flora and fauna of East Africa shapes the company’s approach to travel. Beyond tourism, he founded Hope Girls & Boys School in Arusha and serves as Tanzania Country Director of Friends of Meali International, supporting educational opportunities for local communities.",
      operationsRole: 'Operations Manager',
      operationsAlt: 'Portrait of Nafisa Akida',
      operationsBio: "Nafisa Akida is the Operations Manager at Tanzania & Beyond. Her role focuses on coordinating safari operations and helping ensure that travel arrangements run smoothly, from preparation to the guest experience on the ground.",
      fleetLink: 'Meet our safari fleet',
    },
    fleet: {
      eyebrow: 'Our safari vehicles',
      title: 'Built for the tracks ahead',
      description: "Our own fleet of 20+ customized Toyota Land Cruiser 4x4 safari vehicles is central to our ability to deliver premium private and group journeys. Professional local guides, large viewing windows and pop-up roofs support comfortable travel, wildlife viewing and photography. Owning and managing our fleet gives us greater control over service quality and operational coordination.",
      photoAlt: 'Tanzania & Beyond Toyota Land Cruiser safari vehicles lined up together',
      wildlifeAlt: 'A branded safari vehicle with zebras grazing beside the track',
      design: 'Designed for game drives',
      features: [
        { title: 'Customized 4x4s', description: 'Toyota Land Cruisers adapted for safari travel on unpaved park tracks.' },
        { title: 'Large viewing windows', description: 'Clear views from your seat as you drive through the parks.' },
        { title: 'Pop-up roofs', description: 'An elevated viewpoint for observing wildlife and taking photographs when it is safe to stand.' },
      ],
    },
    responsible: {
      eyebrow: 'Responsible travel',
      title: 'Travel with purpose',
      description: "We believe tourism should create meaningful opportunities for local people. Our commitment to education includes Hope Girls & Boys Primary School, the development of Hope Girls & Boys Secondary School and community education initiatives. We invite guests to learn about Tanzania’s cultures and communities through respectful, thoughtfully arranged experiences.",
      education: {
        title: "Education and opportunity in Arusha",
        description: "Our commitment to education extends beyond the safari experience. Hope Girls & Boys School reflects our founder’s dedication to creating educational opportunities for children and supporting local communities. Through education, we hope to help young people build brighter futures.",
        photoAlt: 'Pupils in blue and yellow school uniforms at Hope Girls and Boys School.',
        photoCaption: 'Pupils at Hope Girls & Boys School, Arusha, Tanzania.',
      },
      guest: {
        title: 'Thoughtful local experiences',
        description: 'If you would like to learn about the cultures and communities along your route, tell us when you plan your safari. We can discuss experiences that suit your interests and can be arranged respectfully.',
      },
    },
    advisors: {
      eyebrow: 'Travel advisors',
      title: 'Plan East Africa with a local team',
      description: 'Work with our Arusha-based team on private and small-group East Africa journeys for your clients.',
      partnership: {
        title: 'How we can work together',
        description: 'Let us know what your clients have in mind and what you need from a local operator.',
      },
      topics: [
        'Tailor-made journeys across Tanzania, Kenya, Rwanda and Uganda',
        'Safari guiding, vehicle logistics and camp arrangements',
        'Confidential trade-rate and familiarization trip enquiries',
      ],
      contact: {
        title: 'Speak with us directly',
        description: 'Include your agency name, preferred contact details and the trip or partnership you would like to discuss.',
      },
      emailAction: 'Send a travel advisor enquiry',
    },
    contact: {
      eyebrow: 'Contact us',
      title: 'Talk to our Arusha team',
      description: 'Get in touch with Tanzania & Beyond to ask about a route, a stay or a safari designed around your group.',
      office: 'Arusha office',
      address: 'Address',
      email: 'Email',
      phone: 'Telephone',
      sendDetails: {
        title: 'Planning a safari?',
        description: 'Share your travel dates, group size and the places or experiences you have in mind. These details will help us shape your itinerary.',
      },
    },
  },
  es: {
    about: {
      eyebrow: 'Sobre nosotros',
      title: 'Nacidos en Tanzania. Inspirados por África.',
      description: 'Tanzania & Beyond is the trading name of Carnivores Safaris Ltd, a proudly Tanzanian-owned safari company offering exceptional, tailor-made journeys across Tanzania, Kenya, Rwanda, and Uganda.',
      story: {
        title: 'Un nuevo nombre. La misma experiencia de confianza.',
        description: 'Ven como nuestro invitado. Vuelve como nuestro amigo.',
      },
      mission: {
        title: 'Nuestra misión',
        description: 'Diseñar viajes personalizados por África Oriental que acerquen a los viajeros a la fauna, los paisajes y las comunidades locales y fomenten un turismo responsable.',
      },
      vision: {
        title: 'Nuestra visión',
        description: 'Ser una de las empresas locales de safaris más reconocidas de África Oriental por la calidad de sus guías, la atención personal y su aportación a las comunidades y a la conservación.',
      },
      team: 'Conoce al equipo',
      founderRole: 'Fundador y director general',
      founderAlt: 'Retrato de Lucas John Mhina',
      founderBio: 'Lucas nació y creció en Arusha. Tiene más de 25 años de experiencia guiando y acompañando a viajeros en Tanzania, Kenia y Ruanda. Fundó Carnivores Safaris Ltd y el colegio Hope Girls & Boys School en Arusha.',
      operationsRole: 'Responsable de operaciones',
      operationsAlt: 'Retrato de Nafisa Akida',
      operationsBio: 'Nafisa Akida es la responsable de operaciones de Tanzania & Beyond. Coordina las operaciones de safari para que los preparativos y la experiencia en destino transcurran con fluidez.',
      fleetLink: 'Conoce nuestra flota de safari',
    },
    fleet: {
      eyebrow: 'Nuestros vehículos de safari',
      title: 'Preparados para las pistas',
      description: 'Nuestra flota de más de 20 Toyota Land Cruiser 4x4 adaptados está al servicio de safaris privados y de grupos pequeños. Gestionamos nuestros vehículos y coordinamos cada viaje con los guías que lo acompañan.',
      photoAlt: 'Una fila de vehículos Toyota Land Cruiser de Tanzania & Beyond',
      wildlifeAlt: 'Un vehículo de safari de la empresa junto a unas cebras que pastan cerca de la pista',
      design: 'Diseñados para observar la fauna',
      features: [
        { title: 'Vehículos 4x4 adaptados', description: 'Toyota Land Cruiser preparados para recorrer las pistas sin asfaltar de los parques.' },
        { title: 'Ventanillas amplias', description: 'Buenas vistas desde el asiento mientras recorres los parques.' },
        { title: 'Techo elevable', description: 'Un punto de vista elevado para observar y fotografiar la fauna cuando sea seguro ponerse de pie.' },
      ],
    },
    responsible: {
      eyebrow: 'Turismo responsable',
      title: 'Viajar con propósito',
      description: 'Creemos en los viajes que permiten conocer con respeto a las personas, la fauna y los paisajes de África Oriental.',
      education: {
        title: 'Educación y oportunidades en Arusha',
        description: 'Nuestro compromiso con la educación va más allá del safari. Hope Girls & Boys School refleja la dedicación de nuestro fundador a crear oportunidades educativas para la infancia y apoyar a las comunidades locales. A través de la educación, esperamos ayudar a los jóvenes a construir un futuro mejor.',
        photoAlt: 'Alumnos con uniformes azules y amarillos en Hope Girls and Boys School.',
        photoCaption: 'Alumnos de Hope Girls & Boys School, Arusha, Tanzania.',
      },
      guest: {
        title: 'Experiencias locales con respeto',
        description: 'Si quieres conocer las culturas y comunidades de tu ruta, cuéntanoslo al planear el safari. Podemos valorar contigo qué experiencias se ajustan a tus intereses y se pueden organizar con respeto.',
      },
    },
    advisors: {
      eyebrow: 'Agencias de viajes',
      title: 'Organiza viajes con un equipo local',
      description: 'Colabora con nuestro equipo en Arusha para diseñar viajes privados y para grupos pequeños por África Oriental.',
      partnership: {
        title: 'Cómo podemos colaborar',
        description: 'Cuéntanos qué buscan tus clientes y qué necesitas de un operador local.',
      },
      topics: [
        'Viajes a medida por Tanzania, Kenia, Ruanda y Uganda',
        'Guías de safari, logística de vehículos y alojamiento en campamentos',
        'Consultas confidenciales sobre tarifas profesionales y viajes de familiarización',
      ],
      contact: {
        title: 'Habla directamente con nosotros',
        description: 'Indica el nombre de tu agencia, tus datos de contacto y el viaje o la colaboración que te gustaría comentar.',
      },
      emailAction: 'Enviar una consulta profesional',
    },
    contact: {
      eyebrow: 'Contacto',
      title: 'Habla con nuestro equipo en Arusha',
      description: 'Contacta con Tanzania & Beyond para preguntar por una ruta, un alojamiento o un safari adaptado a tu grupo.',
      office: 'Oficina en Arusha',
      address: 'Dirección',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      sendDetails: {
        title: '¿Estás planeando un safari?',
        description: 'Cuéntanos cuándo quieres viajar, cuántas personas sois y qué lugares o experiencias te interesan. Con esos datos podremos diseñar tu itinerario.',
      },
    },
  },
};

export const brandSections = {
  en: {
    why: 'Why travel with us?',
    whyCopy: "Local expertise built over decades; experienced safari guides; our own fleet of 20+ safari vehicles and our camps; flexible itineraries; personal service; and a genuine commitment to education and community development.",
    values: 'Core values',
    valueList: ["Authenticity", "Professionalism", "Integrity", "Personalized service", "Respect for nature", "Community", "Passion for East Africa"],
    memberships: 'Professional memberships',
    pillars: [
      { title: 'Expertly guided', detail: 'decades of firsthand guiding expertise.' },
      { title: 'Personally designed', detail: 'journeys tailored to interests, pace and comfort.' },
      { title: 'Authentically African', detail: 'local ownership and genuine hospitality.' },
      { title: 'Meaningful travel', detail: 'respect for wildlife, culture and education.' },
    ],
    positioning: 'Tailor-made journeys across Tanzania, Kenya, Rwanda, and Uganda, with local expertise and personalized service.',
    website: 'Website',
    destinations: 'Destinations',
    destinationList: 'Tanzania, Kenya, Rwanda and Uganda',
  },
  es: {
    why: '¿Por qué viajar con nosotros?',
    whyCopy: 'Décadas de experiencia local, guías experimentados, nuestra propia flota de más de 20 vehículos y nuestros campamentos, itinerarios flexibles, atención personal y un compromiso con la educación y el desarrollo comunitario.',
    values: 'Nuestros valores',
    valueList: ['Autenticidad', 'Profesionalidad', 'Integridad', 'Atención personalizada', 'Respeto por la naturaleza', 'Comunidad', 'Pasión por África Oriental'],
    memberships: 'Afiliaciones profesionales',
    pillars: [
      { title: 'Guías expertos', detail: 'Décadas de experiencia directa como guías.' },
      { title: 'Viajes a medida', detail: 'Rutas diseñadas según tus intereses, ritmo y comodidad.' },
      { title: 'Auténticamente africanos', detail: 'Propiedad local y hospitalidad genuina.' },
      { title: 'Viajes con propósito', detail: 'Respeto por la vida silvestre, la cultura y la educación.' },
    ],
    positioning: 'Viajes a medida por Tanzania, Kenia, Ruanda y Uganda, con experiencia local y atención personalizada.',
    website: 'Sitio web',
    destinations: 'Destinos',
    destinationList: 'Tanzania, Kenia, Ruanda y Uganda',
  },
};
