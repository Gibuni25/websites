import { useEffect, useRef } from 'react';
import type { TripadvisorWidget as WidgetOptions } from '../tripadvisor-widget';
import { approvedTripadvisorWidget } from '../tripadvisor-widget';
import { tripadvisorProfile } from '../launch-copy';

export function TripadvisorWidget({ options, title }: { options?: WidgetOptions | null; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  const approved = options ? approvedTripadvisorWidget(options.mode === 'script' ? options.url : undefined, options.mode === 'iframe' ? options.url : undefined) : null;
  useEffect(() => {
    if (approved?.mode !== 'script' || !host.current) return;
    const script = document.createElement('script');
    script.src = approved.url;
    script.async = true;
    host.current.append(script);
    return () => script.remove();
  }, [approved?.mode, approved?.url]);
  if (!approved) return null;
  return <div className="tripadvisor-widget notranslate" translate="no">
    {approved.mode === 'iframe' ? <iframe src={approved.url} title={title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /> :
      <div ref={host}><div id={approved.containerId} className={'TA_' + approved.widgetType}><a href={tripadvisorProfile} target="_blank" rel="noreferrer">{title}</a></div></div>}
  </div>;
}
