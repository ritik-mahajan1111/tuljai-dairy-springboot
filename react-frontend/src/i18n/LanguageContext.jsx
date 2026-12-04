import { createContext, useCallback, useContext, useEffect, useState } from "react";
import translations from "./translations";

const LanguageContext = createContext(null);
const DEFAULT_LANGUAGE = "hi";
const STORAGE_KEY = "tuljai_language";

export const LANGUAGES = [
  { value: "hi", label: "हिन्दी", description: "Hindi" },
  { value: "mr", label: "मराठी", description: "Marathi" },
  { value: "en", label: "English", description: "English" },
];

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return translations[saved] ? saved : DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next) => {
    if (translations[next]) setLanguageState(next);
  };

  /** t("key") or t("key", { count: 3 }) -> replaces {count} */
  const t = useCallback(
    (key, vars) => {
      let text =
        translations[language]?.[key] ?? translations.en?.[key] ?? key;
      if (vars) {
        Object.entries(vars).forEach(([name, value]) => {
          text = text.replaceAll(`{${name}}`, value);
        });
      }
      return text;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
};
