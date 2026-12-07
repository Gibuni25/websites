import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ children, className = '', onClose, title, closeLabel }: {
  children: ReactNode; className?: string; onClose: () => void; title: string; closeLabel: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    document.body.classList.add('modal-open');
    return () => { element.close(); document.body.classList.remove('modal-open'); };
  }, []);
  return <dialog className={'dialog ' + className} ref={dialog} aria-label={title}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner">
      <button className="icon-button dialog-close" type="button" aria-label={closeLabel} onClick={onClose}><X size={22} /></button>
      {children}
    </div>
  </dialog>;
}
