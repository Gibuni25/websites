import { chooseTranslationLanguage } from './regional-language';

export const nativeLocales = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ar', 'zh', 'ja', 'sw'] as const;
export type NativeLocale = typeof nativeLocales[number];
export const nativeNames: Record<NativeLocale, string> = {
  en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano',
  pt: 'Português', nl: 'Nederlands', ar: 'العربية', zh: '简体中文', ja: '日本語', sw: 'Kiswahili',
};
export function isNativeLocale(code: unknown): code is NativeLocale {
  return typeof code === 'string' && (nativeLocales as readonly string[]).includes(code);
}
export function selectNativeLocale(saved: string | null, country: string | null, browser: readonly string[]): NativeLocale {
  return chooseTranslationLanguage(saved, country, browser, nativeLocales) as NativeLocale;
}

export type Dictionary = Record<string, string>;
const dictionaries = new Map<NativeLocale, Promise<Dictionary>>();
export function loadNativeDictionary(locale: NativeLocale): Promise<Dictionary> {
  if (locale === 'en') return Promise.resolve({});
  let pending = dictionaries.get(locale);
  if (!pending) {
    pending = fetch('/locales/' + locale + '.json').then(async response => {
      if (!response.ok) throw new Error('Language unavailable');
      const data: unknown = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
        !Object.values(data).every(value => typeof value === 'string')) throw new Error('Invalid language file');
      return data as Dictionary;
    }).catch(error => { dictionaries.delete(locale); throw error; });
    dictionaries.set(locale, pending);
  }
  return pending;
}
