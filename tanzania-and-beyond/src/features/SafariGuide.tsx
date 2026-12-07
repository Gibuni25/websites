import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { ui } from '../interface-copy';

export function SafariGuide({ language }: { language: Language }) {
  const copy = ui[language];
  const chat = siteCopy[language].chat;
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState<{ question: string; reply: string; topic?: string }[]>([]);
  const thread = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  useEffect(() => { setConversation([]); }, [language]);
  useEffect(() => { if (thread.current) thread.current.scrollTop = thread.current.scrollHeight; }, [conversation, open]);
  function respond(question: string, answer: string, topic?: string) {
    setConversation(messages => [...messages, { question, reply: answer, topic }]);
  }
  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = new FormData(form).get('question')?.toString().trim() ?? '';
    if (!value) return;
    const normalized = value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    const match = /paga|pago|deposit|pay|book|reserv/.test(normalized) ? 'payments' :
      /when|date|month|fecha|temporada|cuando|season|mes[es]*\b/.test(normalized) ? 'dates' :
      /include|inclu|price|precio|cost|lodge|alojam|hotel/.test(normalized) ? 'included' :
      /safari|route|ruta|elephant|elefante|serengeti|zanzibar|playa|beach|trip|viaje/.test(normalized) ? 'choose' : '';
    respond(value, chat.options.find(option => option.id === match)?.answer ?? copy.helpFallback, match);
    form.reset();
  }
  return <div className="guide-widget" onKeyDown={event => { if (event.key === 'Escape' && open) { setOpen(false); launcher.current?.focus(); } }}>
    {open && <section className="guide-panel" id="safari-guide" aria-label={chat.title}>
      <header><span className="guide-icon"><MessageCircle size={19} /></span><div><strong>{chat.title}</strong><small>{chat.description}</small></div>
        <button className="icon-button" onClick={() => { setOpen(false); launcher.current?.focus(); }} aria-label={chat.close}><X size={20} /></button></header>
      <div className="guide-thread" ref={thread} role="log">
        <p className="bot-message">{chat.prompt}</p>
        {conversation.map(({ question, reply, topic }, index) => <div className="guide-exchange" key={index}><p className="user-message">{question}</p><div className="bot-message"><p>{reply}</p>
          {topic === 'choose' && <a href="/safaris" onClick={() => setOpen(false)}>{siteCopy[language].hero.explore}</a>}
          {topic === 'included' && <a href="/stays" onClick={() => setOpen(false)}>{siteCopy[language].nav.stays}</a>}
          {topic === 'payments' && <a href="/plan">{copy.planAction}</a>}
        </div></div>)}
      </div>
      <div className="guide-options">{chat.options.map(option => <button key={option.id} onClick={() => respond(option.label, option.answer, option.id)}>{option.label}</button>)}</div>
      <form className="guide-input" onSubmit={ask}><label className="sr-only" htmlFor="guide-question">{copy.ask}</label><input id="guide-question" name="question" placeholder={copy.ask} maxLength={250} /><button type="submit" className="icon-button" aria-label={copy.send}><Send size={18} /></button></form>
      <a className="text-button guide-plan" href="/plan">{chat.plan}</a>
    </section>}
    <button ref={launcher} className="guide-launch" aria-expanded={open} aria-controls={open ? 'safari-guide' : undefined} aria-label={open ? chat.close : chat.open} onClick={() => setOpen(!open)}>
      {open ? <X size={22} /> : <MessageCircle size={22} />}<span>{copy.guide}</span>
    </button>
  </div>;
}
