import type { SEO_QUERY_RESULT } from "@/sanity/types";
import { siteUrl } from "@/lib/site";

/**
 * Business details for search engines. Testimonials are left out on purpose: Google treats
 * reviews a business publishes about itself as ineligible.
 */
export default function JsonLd({ settings }: { settings: SEO_QUERY_RESULT }) {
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
        inLanguage: "en",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#business`,
        name: siteName,
        url: siteUrl,
        description: seo?.description ?? undefined,
        image: seo?.ogImage ?? `${siteUrl}/opengraph-image`,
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
