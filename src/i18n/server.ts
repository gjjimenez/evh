/**
 * Server-side i18n utilities — usable in Server Components, layouts and metadata.
 * Never import hooks from here; this file has no "use client" and no React dependencies.
 */
import { cookies } from "next/headers";
import { defaultLocale, isValidLocale, type Locale } from "./config";
import en from "./locales/en.json";
import es from "./locales/es.json";

export type Dict = typeof en;
const dicts: Record<Locale, Dict> = { en, es };

/** Read the active locale from the request cookie. */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get("echofy-locale")?.value;
  return value && isValidLocale(value) ? value : defaultLocale;
}

/** Return the full translation dictionary for a locale. */
export function getDictionary(locale: Locale): Dict {
  return dicts[locale];
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key: string) => {
    if (acc && typeof acc === "object" && key in (acc as object)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

/**
 * Creates a type-safe `t(key)` function bound to a locale.
 * Useful for generating metadata, og:title, etc. in Server Components.
 *
 * @example
 * const t = createT(await getLocale());
 * export async function generateMetadata() {
 *   return { title: t("hero.title") };
 * }
 */
export function createT(locale: Locale) {
  const dict = dicts[locale] as unknown as Record<string, unknown>;
  return function t(key: string): string {
    const value = getNestedValue(dict, key);
    if (typeof value === "string") return value;
    // Fallback to default locale
    const fallback = getNestedValue(
      dicts[defaultLocale] as unknown as Record<string, unknown>,
      key
    );
    return typeof fallback === "string" ? fallback : key;
  };
}
