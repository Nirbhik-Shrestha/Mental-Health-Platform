import { createContext, useContext } from "react";

export const I18nContext = createContext(null);

/** { language, setLanguage, t, locale } */
export const useI18n = () => useContext(I18nContext);

/** t(key, vars) - translated text for the current language. */
export const useT = () => useContext(I18nContext).t;
