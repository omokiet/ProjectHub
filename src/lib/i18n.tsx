import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { en, Translations } from "../locales/en";
import { vi } from "../locales/vi";

type Language = "en" | "vi";

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("en");

  useEffect(() => {
    const stored = localStorage.getItem("app_lang") as Language;
    if (stored === "en" || stored === "vi") {
      setLang(stored);
    }
  }, []);

  const changeLang = (newLang: Language) => {
    if (newLang === lang) return;
    
    // Use View Transitions API for buttery smooth text transitions
    if (document.startViewTransition) {
      document.startViewTransition(() => {
        setLang(newLang);
        localStorage.setItem("app_lang", newLang);
      });
    } else {
      setLang(newLang);
      localStorage.setItem("app_lang", newLang);
    }
  };

  const t = (key: keyof Translations): string => {
    const dict = lang === "vi" ? vi : en;
    return dict[key] || en[key] || key;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
