import { countryGuides } from '../brief-guides';
import { ResponsiveImage } from '../features/ResponsiveImage';
import { practicalTravel, entryAuthorities, monthlyPlanning } from '../travel-practical';
import { Backpack, CalendarDays, ChevronDown, FileCheck2, HeartPulse, MapPin, ShieldCheck } from 'lucide-react';
import type { Language } from '../content';
import { stockPhoto } from '../stock-media';

const sourceUrls = {
  tanzaniaVisa: 'https://visa.immigration.go.tz/guidelines',
  zanzibarInsurance: 'https://inbound.visitzanzibar.go.tz/',
  mainlandInsurance: 'https://inbound.nicinsurance.co.tz/',
  insuranceNotice: 'https://zic.co.tz/2026/10/07/public-notice-clarification-on-the-implementation-of-mandatoryinbound-travel-insurance-for-foreign-visitors-enteringzanzibar-and-tanzania-mainland',
  yellowFever: 'https://www.moh.go.tz/storage/app/uploads/public/65a/f76/a77/65af76a777832906196271.pdf',
  travelHealth: 'https://wwwnc.cdc.gov/travel/destinations/traveler/destinations/tanzania',
  nationalParks: 'https://tanzaniaparks.go.tz/plan-a-trip',
  kenyaEntry: 'https://etakenya.go.ke/general-information',
  rwandaEntry: 'https://www.migration.gov.rw/visa/visitors-visa',
  ugandaEntry: 'https://immigration.go.ug/services/tourist-visa',
} as const;

const sectionIcons = {
  'before-you-travel': MapPin,
  entry: FileCheck2,
  insurance: ShieldCheck,
  health: HeartPulse,
  packing: Backpack,
  seasons: CalendarDays,
};

type SourceLink = { id: keyof typeof sourceUrls; label: string };
type TravelSection = {
  id: keyof typeof sectionIcons;
  title: string;
  paragraphs?: readonly string[];
  points?: readonly string[];
  sources?: readonly SourceLink[];
};
type TravelQuestion = { question: string; answer: string; sources?: readonly SourceLink[] };
type TravelCopy = {
  eyebrow: string;
  title: string;
  description: string;
  navigation: string;
  sections: readonly TravelSection[];
  faqTitle: string;
  questions: readonly TravelQuestion[];
  updated: string;
  plan: string;
  contact: string;
};

const travelCopy: Record<Language, TravelCopy> = {
  en: {
    eyebrow: 'Before you go',
    title: 'Travel information',
    description: 'Prepare for your journey with a checklist for arrival, official entry requirements and practical advice for days in the bush.',
    navigation: 'Travel information topics',
    sections: [
      {
        id: 'before-you-travel', title: 'Once your safari is booked',
        points: [
          'Check the flight numbers, dates and arrival airport against your confirmed itinerary. Let our Arusha team know if a flight changes.',
          'Confirm your meeting point, the first night’s accommodation and how to reach the team on arrival.',
          'Save offline copies of your itinerary, visa approval if needed, return ticket, insurance certificate and emergency contacts.',
          'Tell us early about dietary needs, mobility arrangements and any equipment you plan to bring on internal flights.',
        ],
      },
      {
        id: 'entry', title: 'Passports and visas',
        paragraphs: [
          'For Tanzania, travel with a passport valid for at least six months from arrival and with at least one unused visa page. Have your return ticket available at the border.',
          'Visa exemptions and application rules depend on your nationality. Some travellers need advance approval. Check the appropriate visa category and use the official Immigration portal. The same Tanzanian visa system serves the mainland and Zanzibar.',
        ],
        sources: [{ id: 'tanzaniaVisa', label: 'Tanzania Immigration visa guidelines' }],
      },
      {
        id: 'insurance', title: 'Mandatory inbound insurance',
        paragraphs: [
          'Eligible international visitors must have Tanzania’s mandatory inbound cover. The provider depends on where you first enter the country. Use ZIC for Zanzibar and NIC for mainland Tanzania.',
          'Check whether your policy covers every part of your mainland and Zanzibar itinerary. Keep the certificate and QR code available and check the official portals for current costs, eligibility and exemptions. Review separate travel cover for your activities, medical evacuation and cancellation.',
        ],
        sources: [
          { id: 'zanzibarInsurance', label: 'Zanzibar inbound insurance (ZIC)' },
          { id: 'mainlandInsurance', label: 'Mainland inbound insurance (NIC)' },
          { id: 'insuranceNotice', label: 'Official insurance notice and exemptions' },
        ],
      },
      {
        id: 'health', title: 'Vaccinations and health',
        paragraphs: [
          'Speak with a travel health clinician well before departure. Bring the full itinerary, including airport connections, so they can advise on vaccinations, malaria prevention and mosquito protection.',
          'Tanzania’s Ministry of Health requires yellow fever proof for eligible travellers arriving on the mainland from risk countries, including connections of 12 hours or more in those countries. Check requirements for your route and discuss timing and any exemptions with your clinician.',
        ],
        sources: [
          { id: 'yellowFever', label: 'Tanzania Ministry of Health yellow fever rules (PDF)' },
          { id: 'travelHealth', label: 'CDC travel health guidance for Tanzania and Zanzibar' },
        ],
      },
      {
        id: 'packing', title: 'What to pack',
        points: [
          'Light, neutral layers, a warm fleece for early drives, a rain shell and closed shoes.',
          'A brimmed hat, sunscreen, insect repellent, a reusable water bottle and your personal medication in hand luggage.',
          'Binoculars, a headlamp, charging cables and spare camera batteries. Ask about power at your booked camps if you rely on a powered device.',
          'A soft bag for bush flights. Confirm your airline’s limits before packing, especially for camera equipment.',
        ],
      },
      {
        id: 'seasons', title: 'When to travel',
        paragraphs: [
          'June to October is generally drier and wildlife can be easier to spot around water. The short rains often come in November and December, bringing greener landscapes and good birding. During the long rains around March to May, road conditions can change.',
          'The Great Migration follows rainfall and fresh grass. Tell us if it’s a priority and we can suggest which part of the Serengeti fits your dates.',
        ],
        sources: [{ id: 'nationalParks', label: 'Tanzania National Parks trip guide' }],
      },
    ],
    faqTitle: 'Practical questions',
    questions: [
      {
        question: 'What if my trip also visits Kenya, Rwanda or Uganda?',
        answer: 'Check entry and health requirements for each country in your itinerary, including border crossings and any return to Tanzania. The official authorities can confirm what applies to your passport and route.',
        sources: [
          { id: 'kenyaEntry', label: 'Kenya electronic travel authorisation' },
          { id: 'rwandaEntry', label: 'Rwanda visitor visas' },
          { id: 'ugandaEntry', label: 'Uganda tourist visas' },
        ],
      },
      {
        question: 'What should I confirm for children or mobility needs?',
        answer: 'Share the children’s ages and any mobility needs with our team. We can review drive times, entry rules for activities, vehicle access and the layout of your proposed camps before you confirm.',
      },
      {
        question: 'How do I prepare for a day in the parks?',
        answer: 'Keep water, sun protection and a warm layer within reach and follow your guide’s advice about when to leave the vehicle. Tell your guide if you need a break or have a particular interest, such as birding or photography.',
      },
      {
        question: 'Will I have internet and power at the camps?',
        answer: 'Facilities depend on the camp and room you book. Download documents and maps before leaving town. If you need reliable power or connectivity, ask us to check the details for your confirmed stays.',
      },
      {
        question: 'Can I use a card for personal spending?',
        answer: 'Ask about payment options at your stays and carry a modest amount of Tanzanian shillings for small purchases. Your confirmed proposal sets out the booking currency and which costs are included.',
      },
    ],
    updated: 'Entry and health sources checked 19 November 2026. Recheck the official guidance before departure.',
    plan: 'Plan my safari',
    contact: 'Email the safari team',
  },
  es: {
    eyebrow: 'Antes de salir',
    title: 'Información de viaje',
    description: 'Prepara tu viaje con una lista para la llegada, los requisitos oficiales de entrada y consejos prácticos para tus días de safari.',
    navigation: 'Temas de información de viaje',
    sections: [
      {
        id: 'before-you-travel', title: 'Cuando hayas reservado tu safari',
        points: [
          'Comprueba que los números de vuelo, las fechas y el aeropuerto de llegada coincidan con el itinerario confirmado. Avisa a nuestro equipo en Arusha si cambia algún vuelo.',
          'Confirma el punto de encuentro, el alojamiento de la primera noche y cómo contactar con el equipo al llegar.',
          'Guarda sin conexión el itinerario, la aprobación del visado si la necesitas, el billete de vuelta, el certificado del seguro y los contactos de emergencia.',
          'Avísanos con tiempo de cualquier necesidad alimentaria o de movilidad y del equipo que quieras llevar en vuelos internos.',
        ],
      },
      {
        id: 'entry', title: 'Pasaportes y visados',
        paragraphs: [
          'Para viajar a Tanzania, lleva un pasaporte válido durante al menos seis meses desde la llegada y con una página de visado sin usar. Ten a mano el billete de vuelta en la frontera.',
          'Las exenciones y los trámites dependen de tu nacionalidad. Algunos viajeros necesitan autorización previa. Consulta qué categoría te corresponde y utiliza el portal oficial de Inmigración. El mismo sistema de visados cubre Tanzania continental y Zanzíbar.',
        ],
        sources: [{ id: 'tanzaniaVisa', label: 'Guía de visados de Inmigración de Tanzania' }],
      },
      {
        id: 'insurance', title: 'Seguro obligatorio de entrada',
        paragraphs: [
          'Los visitantes internacionales sujetos al requisito deben contar con el seguro obligatorio de Tanzania. La aseguradora depende del primer punto de entrada al país. Usa ZIC para Zanzíbar y NIC para Tanzania continental.',
          'Una póliza válida para tu viaje puede cubrir ambas partes de Tanzania. Ten a mano el certificado y el código QR y consulta el aviso oficial para conocer las exenciones. Revisa la cobertura adicional para tus actividades, evacuación médica y cancelación.',
        ],
        sources: [
          { id: 'zanzibarInsurance', label: 'Seguro de entrada a Zanzíbar (ZIC)' },
          { id: 'mainlandInsurance', label: 'Seguro de entrada a Tanzania continental (NIC)' },
          { id: 'insuranceNotice', label: 'Aviso oficial y exenciones del seguro' },
        ],
      },
      {
        id: 'health', title: 'Vacunas y salud',
        paragraphs: [
          'Consulta con un profesional de medicina del viajero con suficiente antelación. Lleva el itinerario completo, incluidas las escalas, para que pueda orientarte sobre vacunas, prevención de la malaria y protección contra los mosquitos.',
          'El Ministerio de Salud de Tanzania exige un certificado de vacunación contra la fiebre amarilla a los viajeros sujetos al requisito que llegan al territorio continental desde países de riesgo. Esto incluye escalas de 12 horas o más en esos países. Comprueba las condiciones de tu ruta y consulta los plazos y posibles exenciones con tu profesional sanitario.',
        ],
        sources: [
          { id: 'yellowFever', label: 'Normas sobre fiebre amarilla del Ministerio de Salud de Tanzania (PDF)' },
          { id: 'travelHealth', label: 'Guía de salud de los CDC para Tanzania y Zanzíbar' },
        ],
      },
      {
        id: 'packing', title: 'Qué llevar',
        points: [
          'Ropa ligera de colores neutros, un forro polar para los safaris temprano, un impermeable y calzado cerrado.',
          'Sombrero de ala ancha, protector solar, repelente, botella reutilizable y tus medicamentos en el equipaje de mano.',
          'Prismáticos, linterna frontal, cables de carga y baterías de repuesto para la cámara. Si dependes de un aparato eléctrico, pregunta por el suministro en tus campamentos.',
          'Bolsa de viaje blanda para las avionetas. Comprueba los límites de la aerolínea, sobre todo si llevas equipo fotográfico.',
        ],
      },
      {
        id: 'seasons', title: 'Cuándo viajar',
        paragraphs: [
          'De junio a octubre suele haber menos lluvias y es más fácil ver animales cerca del agua. Las lluvias cortas suelen llegar en noviembre y diciembre, con paisajes más verdes y buenas ocasiones para observar aves. Durante las lluvias largas, entre marzo y mayo, pueden cambiar las condiciones de las pistas.',
          'La Gran Migración sigue las lluvias y los pastos frescos. Si es una prioridad, coméntanoslo para que podamos sugerirte qué zona del Serengeti encaja con tus fechas.',
        ],
        sources: [{ id: 'nationalParks', label: 'Guía de viaje de Parques Nacionales de Tanzania' }],
      },
    ],
    faqTitle: 'Preguntas prácticas',
    questions: [
      {
        question: '¿Y si también visito Kenia, Ruanda o Uganda?',
        answer: 'Consulta los requisitos de entrada y salud de cada país de tu itinerario, incluidos los cruces fronterizos y las entradas de regreso a Tanzania. Las autoridades oficiales pueden confirmar qué se aplica a tu pasaporte y a tu ruta.',
        sources: [
          { id: 'kenyaEntry', label: 'Autorización electrónica de viaje de Kenia' },
          { id: 'rwandaEntry', label: 'Visados de visitante de Ruanda' },
          { id: 'ugandaEntry', label: 'Visados turísticos de Uganda' },
        ],
      },
      {
        question: '¿Qué debo confirmar si viajo con niños o tengo alguna necesidad de movilidad?',
        answer: 'Indica al equipo la edad de los niños y cualquier necesidad de movilidad. Podemos revisar los tiempos de traslado, los requisitos de las actividades, el acceso a los vehículos y la distribución de los campamentos propuestos antes de que confirmes.',
      },
      {
        question: '¿Cómo me preparo para un día en los parques?',
        answer: 'Ten a mano agua, protector solar y ropa de abrigo. Sigue las indicaciones del guía sobre cuándo puedes bajar del vehículo y avísale si necesitas descansar o te interesa alguna actividad, como observar aves o hacer fotos.',
      },
      {
        question: '¿Tendré conexión a internet y electricidad en los campamentos?',
        answer: 'Los servicios dependen del campamento y de la habitación que reserves. Descarga tus documentos y mapas antes de salir de la ciudad. Si necesitas electricidad o conexión estable, pídenos que confirmemos los servicios de tus alojamientos.',
      },
      {
        question: '¿Puedo pagar los gastos personales con tarjeta?',
        answer: 'Pregunta por los medios de pago en tus alojamientos y lleva algunos chelines tanzanos para compras pequeñas. La propuesta confirmada indica la moneda de la reserva y qué gastos están incluidos.',
      },
    ],
    updated: 'Fuentes de entrada y salud consultadas el 19 de noviembre de 2026. Vuelve a comprobar la información oficial antes de viajar.',
    plan: 'Planear mi safari',
    contact: 'Escribir al equipo de safaris',
  },
};

function OfficialLinks({ links }: { links: readonly SourceLink[] }) {
  return <ul className="travel-info-links">{links.map(link =>
    <li key={link.id}><a href={sourceUrls[link.id]}>{link.label}</a></li>,
  )}</ul>;
}

export function TravelInfoPage({ language, planHref = '/plan' }: { language: Language; planHref?: string }) {
  const copy = travelCopy[language];

  return <article className="container travel-info" aria-labelledby="travel-info-title">
    <header className="travel-info-header travel-airport-header">
      <ResponsiveImage className="travel-airport-image" src={'/media/' + stockPhoto('zanzibar-airport').file} width="1600" height="1067"
        alt={stockPhoto('zanzibar-airport').alt.en} fetchPriority="high" />
      <span className="eyebrow"><span />{copy.eyebrow}</span>
      <h1 id="travel-info-title">{copy.title}</h1>
      <p>{copy.description}</p>
    </header>
    <nav className="travel-info-nav" aria-label={copy.navigation}>
      {copy.sections.map(section => <a key={section.id} href={'#' + section.id}>{section.title}</a>)}
      <a href="#travel-info-faq">{copy.faqTitle}</a>
    </nav>
    <section className="travel-country-planning" aria-labelledby="travel-country-title"><h2 id="travel-country-title">Plan for each country on your route</h2><div className="company-equal-grid">{entryAuthorities.map(([name,href]) => {const id = name.toLowerCase() as keyof typeof countryGuides;return <section className="page-panel" id={'country-'+id} key={name}><h3>{name}</h3><p>{countryGuides[id].season}</p><p>{id === 'tanzania' ? 'Check mainland and Zanzibar entry and inbound insurance requirements for the full route.' : id === 'kenya' ? 'Check current electronic travel authorisation requirements and any nationality exemptions.' : 'Check current visa requirements and reserve any specialist primate permits before confirming flights.'}</p><p>Discuss vaccinations, malaria prevention and transit requirements with a travel health clinician. Confirm insurance for your activities, treatment and evacuation.</p><div className="detail-actions"><a className="text-button" href={href} target="_blank" rel="noreferrer">Official entry requirements</a><a className="text-button" href={'https://wwwnc.cdc.gov/travel/destinations/traveler/none/'+id} target="_blank" rel="noreferrer">Travel health guidance</a><a className="text-button" href={'/destinations/'+id}>Explore {name}</a></div></section>;})}</div></section>
    <div className="travel-info-grid">
      {copy.sections.map(section => {
        const Icon = sectionIcons[section.id];
        const headingId = section.id + '-title';
        return <section className="travel-info-card" key={section.id} id={section.id} aria-labelledby={headingId}>
          <div className="travel-info-card-heading"><Icon size={22} aria-hidden="true" /><h2 id={headingId}>{section.title}</h2></div>
          {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {section.points && <ul className="travel-info-checklist">{section.points.map(point => <li key={point}>{point}</li>)}</ul>}
          {section.sources && <OfficialLinks links={section.sources} />}
        </section>;
      })}
    </div>
    <section className="travel-practical" aria-labelledby="travel-practical-title"><h2 id="travel-practical-title">Planning a comfortable East African journey</h2>
      <p><a className="button button-outline" href="/pre-departure-guide.pdf" download>Download the pre-departure guide</a> <a className="text-button" href="/migration-guide">Migration seasonal guide</a></p>
      <section className="page-panel monthly-guide"><h3>Month-by-month safari planning</h3><p>Typical patterns only. Altitude, region and annual rainfall change conditions. Our team will advise on your exact route.</p><div className="monthly-table-wrap"><table><thead><tr><th scope="col">Month</th><th scope="col">Tanzania and Kenya</th><th scope="col">Rwanda and Uganda</th></tr></thead><tbody>{monthlyPlanning.map(([month, plains, forests]) => <tr key={month}><th scope="row">{month}</th><td>{plains}</td><td>{forests}</td></tr>)}</tbody></table></div></section>
      <div className="travel-info-grid">{practicalTravel.map(topic => <section className="travel-info-card" key={topic.id} id={topic.id}><h3>{topic.title}</h3><p>{topic.text}</p></section>)}</div>
      <section className="page-panel"><h3>Official entry information for all four countries</h3><p>Entry rules depend on nationality, transit route and travel dates. Check each country’s official requirements before booking and again before departure.</p><ul>{entryAuthorities.map(([name, href]) => <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}: official immigration information</a></li>)}</ul><p>General planning guidance prepared 15 December 2026. Existing entry and health source review dates are shown below; confirm current official rules for your trip.</p></section>
    </section>
    <section className="travel-info-faq" id="travel-info-faq" aria-labelledby="travel-info-faq-title">
      <h2 id="travel-info-faq-title">{copy.faqTitle}</h2>
      {copy.questions.map(item => <details key={item.question}>
        <summary>{item.question}<ChevronDown size={18} aria-hidden="true" /></summary>
        <p>{item.answer}</p>
        {item.sources && <OfficialLinks links={item.sources} />}
      </details>)}
    </section>
    <p className="fine-print travel-info-updated">{copy.updated}</p>
    <div className="travel-info-actions">
      <a className="button button-green" href={planHref}>{copy.plan}</a>
      <a className="button button-outline" href="mailto:info@tanzaniaandbeyond.com">{copy.contact}</a>
    </div>
  </article>;
}
