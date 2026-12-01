"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { type Locale, defaultLocale, isValidLocale } from "@/i18n/config";
import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";

const translations: Record<Locale, typeof en> = { en, es };

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  tArray: (key: string) => string[];
  tObject: <T = unknown>(key: string) => T;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key: string) => {
    if (acc && typeof acc === "object" && key in (acc as object)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export function I18nProvider({
  children,
  initialLocale = defaultLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // With route-based i18n, the locale comes from the URL ([lang] param).
  // We keep localStorage only as a hint for the LanguageSwitcher redirect target,
  // but the source of truth is always `initialLocale` (= URL segment).

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("echofy-locale", newLocale);
    document.cookie = `echofy-locale=${newLocale};path=/;max-age=31536000`;
  }, []);

  const t = useCallback(
    (key: string): string => {
      const dict = translations[locale] as unknown as Record<string, unknown>;
      const value = getNestedValue(dict, key);
      if (typeof value === "string") return value;
      const fallback = getNestedValue(
        translations[defaultLocale] as unknown as Record<string, unknown>,
        key
      );
      return typeof fallback === "string" ? fallback : key;
    },
    [locale]
  );

  const tArray = useCallback(
    (key: string): string[] => {
      const dict = translations[locale] as unknown as Record<string, unknown>;
      const value = getNestedValue(dict, key);
      if (Array.isArray(value)) return value as string[];
      return [];
    },
    [locale]
  );

  const tObject = useCallback(
    <T = unknown>(key: string): T => {
      const dict = translations[locale] as unknown as Record<string, unknown>;
      const value = getNestedValue(dict, key);
      return value as T;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, tArray, tObject }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
