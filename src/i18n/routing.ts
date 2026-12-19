import { defineRouting } from "next-intl/routing";

/** Indonesian lives at `/`, every other locale under its prefix (`/en`). */
export const routing = defineRouting({
  locales: ["id", "en"],
  defaultLocale: "id",
  localePrefix: "as-needed",
  // Remember a manual switch for a year
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
  // hreflang comes from the page metadata and sitemap instead of a response header
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
