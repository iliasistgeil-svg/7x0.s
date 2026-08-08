"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Language = "en" | "de";

const LanguageContext = createContext<{
  lang: Language;
  setLang: (l: Language) => void;
}>({ lang: "en", setLang: () => {} });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("7x0-lang") as Language | null;
      if (saved === "de" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  function setLang(l: Language) {
    setLangState(l);
    try {
      localStorage.setItem("7x0-lang", l);
    } catch {}
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
