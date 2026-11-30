import React, { createContext, useContext, useEffect, useState } from 'react';
import type { LanguageCode } from '../types/zaraa';

interface LanguageContextValue {
  lang: LanguageCode;
  isUrdu: boolean;
  setLang: (lang: LanguageCode) => void;
  toggleLang: () => void;
  t: (enText: string, urText: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => {
    try {
      const saved = window.sessionStorage.getItem('zaraa_lang');
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      window.sessionStorage.setItem('zaraa_lang', lang);
    } catch {
      // Ignore storage access restriction
    }
  }, [lang]);

  const setLang = (next: LanguageCode) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ur' : 'en'));
  const t = (enText: string, urText: string) => (lang === 'ur' ? urText : enText);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isUrdu: lang === 'ur',
        setLang,
        toggleLang,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
