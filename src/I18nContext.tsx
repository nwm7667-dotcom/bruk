import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getLocale,
  Language,
  loadLanguage,
  saveLanguage,
  TranslationPack,
  TRANSLATIONS,
} from './i18n';

interface I18nContextValue {
  lang: Language;
  locale: string;
  t: TranslationPack;
  setLang: (lang: Language) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function syncDocumentMeta(lang: Language, pack: TranslationPack): void {
  document.documentElement.lang = lang;
  document.title = pack.meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', pack.meta.description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', pack.meta.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', pack.meta.description);
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => loadLanguage());

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    saveLanguage(next);
  }, []);

  const t = TRANSLATIONS[lang];
  const locale = getLocale(lang);

  useEffect(() => {
    syncDocumentMeta(lang, t);
  }, [lang, t]);

  const value = useMemo<I18nContextValue>(
    () => ({ lang, locale, t, setLang }),
    [lang, locale, t, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
