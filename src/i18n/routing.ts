import { defineRouting } from "next-intl/routing";

/** Indonesian lives at `/`, every other locale under its prefix (`/en`). */
export const routing = defineRouting({
  locales: ["id", "en"],
  defaultLocale: "id",
  localePrefix: "as-needed",
  // Always default to Indonesian on `/` regardless of browser Accept-Language or cookies
  localeDetection: false,
  localeCookie: false,
  // hreflang comes from the page metadata and sitemap instead of a response header
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
