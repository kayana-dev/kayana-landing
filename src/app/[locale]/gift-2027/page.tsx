import type { Metadata } from "next";
import { stegaClean } from "next-sanity";
import { getLocale, getTranslations } from "next-intl/server";
import Gift2027Experience from "@/components/gift2027/Gift2027Experience";
import SkipLink from "@/components/ui/SkipLink";
import { LOCALES } from "@/i18n/locales";
import { routing, type Locale } from "@/i18n/routing";
import { sanityFetch } from "@/sanity/live";
import { SEO_QUERY } from "@/sanity/queries";

function giftPath(locale: Locale): string {
  return locale === routing.defaultLocale ? "/gift-2027" : `/${locale}/gift-2027`;
}

async function fetchSiteSettings(locale: Locale) {
  try {
    const { data } = await sanityFetch({
      query: SEO_QUERY,
      params: { locale },
      stega: false,
      tags: ["sanity"],
    });
    return data;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const [t, settings] = await Promise.all([
    getTranslations("Gift2027"),
    fetchSiteSettings(locale),
  ]);

  const siteName = stegaClean(settings?.siteName) || "Kayana Moment";
  const title = t("metaTitle");
  const description = t("metaDescription");
  const path = giftPath(locale);

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ...Object.fromEntries(routing.locales.map((loc) => [loc, giftPath(loc)])),
        "x-default": "/gift-2027",
      },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName,
      title: `${title} — ${siteName}`,
      description,
      locale: LOCALES[locale].openGraph,
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => LOCALES[other].openGraph),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${siteName}`,
      description,
    },
  };
}

export default async function Gift2027Page() {
  const locale = (await getLocale()) as Locale;
  const settings = await fetchSiteSettings(locale);

  const siteName = stegaClean(settings?.siteName) || "Kayana Moment";
  const whatsappNumber = stegaClean(settings?.whatsappNumber) || null;

  return (
    <>
      <SkipLink />
      <Gift2027Experience siteName={siteName} whatsappNumber={whatsappNumber} />
    </>
  );
}
