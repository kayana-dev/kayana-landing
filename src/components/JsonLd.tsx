import type { SEO_QUERY_RESULT } from "@/sanity/types";
import { LOCALES, localePath } from "@/i18n/locales";
import type { Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

/**
 * Business details for search engines. Testimonials are left out on purpose: Google treats
 * reviews a business publishes about itself as ineligible.
 */
export default function JsonLd({
  settings,
  locale,
}: {
  settings: SEO_QUERY_RESULT;
  locale: Locale;
}) {
  if (!settings?.siteName) return null;
  const { siteName, seo, whatsappNumber, email, instagram, location } = settings;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        inLanguage: Object.keys(LOCALES),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#business`,
        name: siteName,
        url: new URL(localePath(locale), siteUrl).href,
        description: seo?.description ?? undefined,
        image: seo?.ogImage ?? `${siteUrl}/${locale}/opengraph-image`,
        telephone: whatsappNumber ? `+${whatsappNumber}` : undefined,
        email: email ?? undefined,
        address: location ?? undefined,
        areaServed: location ?? undefined,
        sameAs: instagram ? [`https://instagram.com/${instagram}`] : undefined,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // CMS text can't close the script tag once "<" is escaped
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
