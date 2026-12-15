"use client";

import { createContext, useContext, useCallback, useEffect, useState } from "react";
import { t as translate, type Language, translations } from "./translations";

export { translate as t, type Language, translations };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "marketscope-language";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("fr");

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    let saved: Language | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === "fr" || raw === "en") saved = raw;
    } catch {
      // ignore
    }
    const initial = saved ?? "fr";
    setLanguageState(initial);
    document.documentElement.lang = initial;
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return { language: "fr", setLanguage: () => {} };
  }
  return ctx;
}
