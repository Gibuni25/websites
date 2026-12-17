import { useEffect } from 'react';

// Warm approaching pictures, without downloading every film or every page at startup.
export function usePageReadiness() {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData) return;
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const image = entry.target as HTMLImageElement;
        image.loading = 'eager';
        observer?.unobserve(image);
      }
    }, { rootMargin: connection?.effectiveType?.includes('2g') ? '500px' : '1600px' }) : null;
    const images = () => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach(image => observer?.observe(image));
    images();
    const updates = new MutationObserver(records => { if (records.some(record => record.addedNodes.length)) images(); });
    updates.observe(document.getElementById('root')!, { childList: true, subtree: true });
    const prefetched = new Set<string>();
    function warmLink(event: Event) {
      const target = event.target;
      const link = target instanceof Element ? target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.download || link.target === '_blank') return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.[a-z0-9]+$|^\/(?:api|staff|proposal)(?:\/|$)/i.test(url.pathname) || prefetched.has(url.pathname) || prefetched.size >= 8) return;
      prefetched.add(url.pathname);
      const hint = document.createElement('link'); hint.rel = 'prefetch'; hint.href = url.pathname; hint.as = 'document'; document.head.append(hint);
    }
    document.addEventListener('pointerover', warmLink, { passive: true });
    document.addEventListener('focusin', warmLink);
    return () => { observer?.disconnect(); updates.disconnect(); document.removeEventListener('pointerover', warmLink); document.removeEventListener('focusin', warmLink); };
  }, []);
}
