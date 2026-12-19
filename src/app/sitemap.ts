import type { MetadataRoute } from "next";
import { languageAlternates, localePath } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

const absolute = (path: string) => new URL(path, siteUrl).href;

// In-page anchors aren't separate URLs, so each locale has one entry
export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.map((locale) => ({
    url: absolute(localePath(locale)),
    alternates: { languages: languageAlternates(absolute) },
  }));
}
