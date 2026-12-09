import { useEffect, useState } from "react";

const STORAGE_KEY = "bix-rio-language";

export function useLanguageController() {
  const [locale, setLocale] = useState(() => {
    if (typeof window === "undefined") return "pt";
    return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "pt";
  });

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "pt-BR";
  }, [locale]);

  const toggleLanguage = () => {
    const nextLocale = locale === "pt" ? "en" : "pt";
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
    setLocale(nextLocale);
  };

  return { locale, toggleLanguage };
}
