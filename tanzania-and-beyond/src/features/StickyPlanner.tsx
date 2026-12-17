import { CalendarDays, X } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../content';

export function StickyPlanner({ language, onOpen }: { language: Language; onOpen: () => void }) {
  const [compact, setCompact] = useState(false);
  return <aside className={'sticky-trip-planner' + (compact ? ' is-compact' : '')} aria-label={language === 'es' ? 'Planea tu viaje' : 'Start planning your trip'}>
    {!compact && <><button className="planner-minimise" type="button" aria-label={language === 'es' ? 'Minimizar invitación' : 'Minimise trip invitation'} onClick={() => setCompact(true)}><X size={16} /></button>
      <strong>{language === 'es' ? 'Tu safari empieza aquí' : 'Your safari starts here'}</strong><span>{language === 'es' ? 'Consulta gratuita. Un viaje a tu medida.' : 'Free advice. A journey made for you.'}</span></>}
    <button className="sticky-plan-action" type="button" onClick={onOpen}><CalendarDays size={18} aria-hidden="true" />{language === 'es' ? 'Planea tu viaje' : 'Start planning your trip'}</button>
  </aside>;
}
