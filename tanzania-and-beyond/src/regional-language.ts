const groups: Record<string, string> = {
  es: 'ES AR BO CL CO CR CU DO EC GQ GT HN MX NI PA PE PR PY SV UY VE',
  fr: 'FR BF BJ CD CF CG CI CM DJ GA GN HT LU MC MG ML NE SN TD TG',
  de: 'DE AT LI', it: 'IT SM VA', pt: 'PT BR AO CV GW MZ ST',
  nl: 'NL SR', ar: 'AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE',
  zh: 'CN TW', ja: 'JP', ko: 'KR', ru: 'RU BY', uk: 'UA', pl: 'PL',
  cs: 'CZ', sk: 'SK', hu: 'HU', ro: 'RO MD', bg: 'BG', el: 'GR CY',
  tr: 'TR', sv: 'SE', da: 'DK', no: 'NO', fi: 'FI', he: 'IL',
  en: 'US GB AU NZ IE', sw: 'TZ KE', id: 'ID', ms: 'MY BN', th: 'TH', vi: 'VN',
  fa: 'IR', ur: 'PK', bn: 'BD', ta: 'LK', ne: 'NP',
};

// These complete local translations need no translation provider or API key.
export function chooseNativeLanguage(saved: string | null, country: string | null, browser: readonly string[]): 'en' | 'es' {
  if (saved === 'en' || saved === 'es') return saved;
  if (country && /^[A-Z]{2}$/i.test(country) && country.toUpperCase() !== 'XX') {
    return groups.es.split(' ').includes(country.toUpperCase()) ? 'es' : 'en';
  }
  for (const locale of browser) {
    const code = locale.toLowerCase().split('-')[0];
    if (code === 'en' || code === 'es') return code;
  }
  return 'en';
}

// Country is a starting suggestion; multilingual countries always retain a selector.
export function regionalLanguage(country: string | null): string | null {
  if (!country) return null;
  return Object.entries(groups).find(([, countries]) => countries.split(' ').includes(country.toUpperCase()))?.[0] ?? null;
}

export function chooseTranslationLanguage(saved: string | null, country: string | null, browser: readonly string[], enabled: readonly string[]): string {
  const match = (value: string | null) => {
    if (!value) return undefined;
    const normalized = value.toLowerCase();
    return enabled.find(code => code === normalized) ?? enabled.find(code => code === normalized.split('-')[0]);
  };
  return match(saved) ?? match(regionalLanguage(country)) ?? browser.map(match).find(Boolean) ?? 'en';
}
