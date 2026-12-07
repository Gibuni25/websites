import type { Dictionary, NativeLocale } from './native-locales';

const excluded = 'script,style,textarea,pre,code,.notranslate,.user-message,.review-card,[data-no-translate]';
const attributes = ['alt', 'aria-label', 'placeholder', 'title', 'label'];
type Source = { original: string; rendered: string };

// Local dictionaries only. Never insert markup, replace elements or touch form values.
// Keeping text nodes intact lets React continue to own structure and event handlers.
export function localizeDocument(root: HTMLElement, locale: NativeLocale, dictionary: Dictionary): () => void {
  const textSources = new Map<Text, Source>();
  const attributeSources = new Map<Element, Map<string, Source>>();
  let frame = 0;
  let stopped = false;
  const translate = (source: string): string => {
    const trimmed = source.trim();
    let translated = Object.hasOwn(dictionary, trimmed) ? dictionary[trimmed] : undefined;
    if (translated === undefined && trimmed.includes(' | ')) {
      translated = trimmed.split(' | ').map(part => dictionary[part] ?? part).join(' | ');
    }
    // Month selectors are generated over time, rather than frozen into a language file.
    if (translated === undefined && /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/.test(trimmed)) {
      const date = new Date(trimmed + ' 15 12:00:00 GMT');
      if (!Number.isNaN(date.valueOf())) translated = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
    }
    return translated === undefined ? source : source.replace(trimmed, () => translated!);
  };
  const observe = () => observer.observe(document.documentElement, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: attributes });
  const apply = () => {
    frame = 0;
    if (stopped) return;
    observer.disconnect();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    const title = document.querySelector('title')?.firstChild;
    if (title?.nodeType === Node.TEXT_NODE) nodes.push(title as Text);
    for (const node of nodes) {
      if (node.parentElement?.closest(excluded)) continue;
      const previous = textSources.get(node);
      const original = previous && node.data === previous.rendered ? previous.original : node.data;
      const rendered = translate(original);
      if (rendered !== node.data) node.data = rendered;
      textSources.set(node, { original, rendered });
    }
    for (const element of root.querySelectorAll<HTMLElement>('[alt],[aria-label],[placeholder],[title],[label]')) {
      if (element.closest(excluded)) continue;
      const sources = attributeSources.get(element) ?? new Map<string, Source>();
      for (const name of attributes) {
        const value = element.getAttribute(name);
        if (value === null) continue;
        const previous = sources.get(name);
        const original = previous && value === previous.rendered ? previous.original : value;
        const rendered = translate(original);
        if (value !== rendered) element.setAttribute(name, rendered);
        sources.set(name, { original, rendered });
      }
      attributeSources.set(element, sources);
    }
    // Release detached content when dialogs, filters and chat messages change.
    for (const node of textSources.keys()) if (!node.isConnected) textSources.delete(node);
    for (const element of attributeSources.keys()) if (!element.isConnected) attributeSources.delete(element);
    observe();
  };
  const observer = new MutationObserver(() => { if (!frame && !stopped) frame = requestAnimationFrame(apply); });
  apply();
  return () => {
    stopped = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const [node, source] of textSources) if (node.isConnected && node.data === source.rendered) node.data = source.original;
    for (const [element, sources] of attributeSources) for (const [name, source] of sources) {
      if (element.isConnected && element.getAttribute(name) === source.rendered) element.setAttribute(name, source.original);
    }
  };
}
