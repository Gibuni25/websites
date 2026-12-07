export type Language = 'en' | 'es'

type ChatTopic = 'choose' | 'included' | 'dates' | 'payments'
type LodgeId = 'serengeti-camp' | 'karatu-lodge' | 'zanzibar-stay'

type SiteCopy = {
  nav: { home: string; safaris: string; stays: string; reviews: string; plan: string; skip: string }
  hero: { eyebrow: string; title: string; accent: string; description: string; explore: string; film: string; caption: string }
  chat: { title: string; description: string; open: string; close: string; prompt: string; options: readonly { id: ChatTopic; label: string; answer: string }[]; plan: string }
  reviews: { eyebrow: string; title: string; description: string; google: string; tripadvisor: string }
  lodges: { eyebrow: string; title: string; description: string; items: readonly { id: LodgeId; title: string; location: string; description: string }[] }
  footer: { tagline: string; explore: string; getInTouch: string; newsletter: string; privacy: string; preferences: string; rights: string }
}

export const siteCopy: Record<Language, SiteCopy> = {
  en: {
    nav: { home: 'Home', safaris: 'Safari Experiences', stays: 'Where you’ll stay', reviews: 'Reviews', plan: 'Plan my safari', skip: 'Skip to content' },
    hero: {
      eyebrow: 'Locally owned in Arusha, Tanzania',
      title: 'Discover Tanzania.',
      accent: 'Explore Beyond.',
      description: 'Authentic East African journeys. Exceptional personal service.',
      explore: 'Explore Our Journeys',
      film: 'Watch the film',
      caption: 'Tanzania’s northern circuit',
    },
    chat: {
      title: 'Safari guide',
      description: 'Find a route, explore stays or get help planning your trip.',
      open: 'Open the safari guide',
      close: 'Close the safari guide',
      prompt: 'Karibu! What would you like to know?',
      options: [
        { id: 'choose', label: 'Which trip suits me?', answer: 'Start with Tanzania Classic for the northern parks, Safari & Zanzibar for wildlife and the coast, or explore Rwanda and Uganda for guided primate treks.' },
        { id: 'included', label: 'What is included?', answer: 'Tell us your dates and group size to get a proposal with the route, accommodation, transport and a breakdown of costs. The sample routes show what a trip could look like.' },
        { id: 'dates', label: 'Can I choose my dates?', answer: 'Yes. Share your preferred dates or say if they are flexible. A trip proposal can take your interests, pace and available dates into account.' },
        { id: 'payments', label: 'How do I pay?', answer: 'Start with a trip request to confirm dates and pricing. Keep your booking reference handy when paying for a confirmed itinerary.' },
      ],
      plan: 'Start a trip request',
    },
    reviews: { eyebrow: 'Guest reviews', title: 'Stories from the safari', description: 'Guest reviews will be displayed here once our review profiles are connected.', google: 'Google Reviews', tripadvisor: 'Tripadvisor' },
    lodges: {
      eyebrow: 'Rest well in the wild',
      title: 'Where you could stay',
      description: 'A look at the kinds of places you could stay. Your proposal will name the properties available for your dates.',
      items: [
        { id: 'serengeti-camp', title: 'A tented camp in the Serengeti', location: 'Serengeti', description: 'Canvas walls, an en-suite bathroom and a seat outside to listen to the bush after dark.' },
        { id: 'karatu-lodge', title: 'A lodge in the highlands', location: 'Karatu', description: 'A garden and a quiet terrace for the evening between Ngorongoro and Tarangire.' },
        { id: 'zanzibar-stay', title: 'A small resort by the sea', location: 'Zanzibar', description: 'A shaded veranda, easy access to the beach and time to wake up slowly.' },
      ],
    },
    footer: { tagline: 'Tanzania’s wildlife, highlands and coast, at your pace.', explore: 'Explore', getInTouch: 'Get in touch', newsletter: 'Safari notes', privacy: 'Privacy', preferences: 'Cookie preferences', rights: 'All rights reserved.' },
  },
  es: {
    nav: { home: 'Inicio', safaris: 'Experiencias de safari', stays: 'Dónde alojarte', reviews: 'Opiniones', plan: 'Planear mi safari', skip: 'Saltar al contenido' },
    hero: {
      eyebrow: 'Empresa local de Arusha, Tanzania',
      title: 'Descubre Tanzania.',
      accent: 'Viaja más allá.',
      description: 'Safaris privados y viajes en grupos pequeños por Tanzania, Kenia, Ruanda y Uganda. Diseñados según tus intereses, comodidad y ritmo.',
      explore: 'Explorar nuestros viajes',
      film: 'Ver el vídeo',
      caption: 'El circuito del norte de Tanzania',
    },
    chat: {
      title: 'Guía de safari',
      description: 'Encuentra una ruta, descubre alojamientos o pide ayuda para organizar el viaje.',
      open: 'Abrir la guía de safari',
      close: 'Cerrar la guía de safari',
      prompt: '¡Karibu! ¿Qué te gustaría saber?',
      options: [
        { id: 'choose', label: '¿Qué viaje me conviene?', answer: 'Elige el safari clásico por Tanzania para visitar los parques del norte, Safari y Zanzíbar para combinar fauna y costa, o explora Ruanda y Uganda para ver primates con guía.' },
        { id: 'included', label: '¿Qué está incluido?', answer: 'Cuéntanos tus fechas y cuántas personas viajan para recibir una propuesta con la ruta, los alojamientos, el transporte y el desglose de costes. Los itinerarios de ejemplo te dan una idea del viaje.' },
        { id: 'dates', label: '¿Puedo elegir las fechas?', answer: 'Sí. Indica las fechas que prefieres o si tienes flexibilidad. La propuesta puede tener en cuenta tus intereses, tu ritmo y las fechas disponibles.' },
        { id: 'payments', label: '¿Cómo se paga?', answer: 'Solicita primero una propuesta para confirmar las fechas y el precio. Ten a mano la referencia de tu reserva al pagar un itinerario confirmado.' },
      ],
      plan: 'Solicitar una propuesta',
    },
    reviews: { eyebrow: 'Opiniones de viajeros', title: 'Historias de safari', description: 'Las opiniones de nuestros viajeros aparecerán aquí cuando conectemos nuestros perfiles en las plataformas de reseñas.', google: 'Reseñas de Google', tripadvisor: 'Tripadvisor' },
    lodges: {
      eyebrow: 'Descansa en plena naturaleza',
      title: 'Dónde podrías alojarte',
      description: 'Descubre los tipos de alojamiento que puedes encontrar. Tu propuesta incluirá los nombres de los disponibles en tus fechas.',
      items: [
        { id: 'serengeti-camp', title: 'Un campamento de tiendas en el Serengeti', location: 'Serengeti', description: 'Paredes de lona, baño privado y una silla al aire libre para escuchar la sabana al anochecer.' },
        { id: 'karatu-lodge', title: 'Un lodge en las tierras altas', location: 'Karatu', description: 'Un jardín y una terraza tranquila para pasar la tarde entre Ngorongoro y Tarangire.' },
        { id: 'zanzibar-stay', title: 'Un pequeño hotel junto al mar', location: 'Zanzíbar', description: 'Una terraza a la sombra, acceso fácil a la playa y tiempo para despertarte sin prisas.' },
      ],
    },
    footer: { tagline: 'La fauna, las montañas y la costa de Tanzania, a tu ritmo.', explore: 'Explorar', getInTouch: 'Contáctanos', newsletter: 'Noticias de safari', privacy: 'Privacidad', preferences: 'Preferencias de cookies', rights: 'Todos los derechos reservados.' },
  },
}
