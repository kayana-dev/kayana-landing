import { routing, type Locale } from "./routing";

export const LOCALES: Record<Locale, { label: string; name: string; openGraph: string }> = {
  id: { label: "ID", name: "Bahasa Indonesia", openGraph: "id_ID" },
  en: { label: "EN", name: "English", openGraph: "en_US" },
};

/** Path of the landing page in a locale: `/` or `/en`. */
export function localePath(locale: Locale) {
  return locale === routing.defaultLocale ? "/" : `/${locale}`;
}

/** hreflang map. `toUrl` turns a path into the form the caller needs. */
export function languageAlternates(toUrl: (path: string) => string = (path) => path) {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, toUrl(localePath(locale))])),
    "x-default": toUrl("/"),
  };
}
