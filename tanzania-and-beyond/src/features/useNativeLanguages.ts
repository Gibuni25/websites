import { useEffect, useState } from 'react';
import type { Language } from '../content';
import { getPreference, setPreference } from '../services';
import { isNativeLocale, loadNativeDictionary, nativeLocales, nativeNames, selectNativeLocale } from '../native-locales';
import type { NativeLocale } from '../native-locales';
import { localizeDocument } from '../localize-document';

export function useNativeLanguages(country: string | null | undefined, excluded: boolean, setBase: (language: Language) => void) {
  const [current, setCurrent] = useState<NativeLocale>('en');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (excluded) return;
    const saved = getPreference('native-language') ?? getPreference('translation-language') ?? getPreference('language');
    setCurrent(selectNativeLocale(saved, country ?? null, navigator.languages ?? [navigator.language]));
  }, [country, excluded]);
  useEffect(() => {
    if (excluded) return;
    let active = true;
    let restore: (() => void) | undefined;
    setBase(current === 'es' ? 'es' : 'en');
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    setError(false);
    setLoading(current !== 'en');
    if (current !== 'en') {
      loadNativeDictionary(current).then(dictionary => {
        if (!active) return;
        const root = document.getElementById('root');
        if (root) restore = localizeDocument(root, current, dictionary);
        setLoading(false);
      }).catch(() => { if (active) { setError(true); setLoading(false); document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; } });
    }
    return () => { active = false; restore?.(); };
  }, [current, excluded, setBase, attempt]);
  return { ready: true, current, loading, error, languages: [...nativeLocales],
    name: (code: string) => isNativeLocale(code) ? nativeNames[code] : code,
    select: (code: string) => {
      if (!isNativeLocale(code)) return;
      setPreference('native-language', code);
      setCurrent(code);
      if (code === current && error) setAttempt(value => value + 1);
    },
  };
}
