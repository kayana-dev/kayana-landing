import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import SkipLink from "@/components/ui/SkipLink";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import About from "@/components/About";
import RecentFeed from "@/components/RecentFeed";
import CtaBanner1 from "@/components/CtaBanner1";
import Testimonials from "@/components/Testimonials";
import CtaBanner2 from "@/components/CtaBanner2";
import Footer from "@/components/Footer";
import { languageAlternates, LOCALES, localePath } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { sanityFetch } from "@/sanity/live";
import { HOME_PAGE_QUERY, SEO_QUERY } from "@/sanity/queries";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { data } = await sanityFetch({ query: SEO_QUERY, params: { locale }, stega: false, tags: ["sanity"] });

  const title = data?.seo?.title ?? data?.siteName ?? undefined;
  const description = data?.seo?.description ?? undefined;

  return {
    // absolute: the Studio title is already complete, so it skips the layout's template
    title: title ? { absolute: title } : undefined,
    description,
    alternates: { canonical: localePath(locale), languages: languageAlternates() },
    openGraph: {
      type: "website",
      url: localePath(locale),
      siteName: data?.siteName ?? undefined,
      title,
      description,
      locale: LOCALES[locale].openGraph,
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => LOCALES[other].openGraph),
      // Left out when the Studio has no share image, so opengraph-image.tsx applies
      ...(data?.seo?.ogImage && { images: [{ url: data.seo.ogImage }] }),
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Home() {
  const locale = await getLocale();
  const [{ data }, { data: seo }] = await Promise.all([
    sanityFetch({ query: HOME_PAGE_QUERY, params: { locale }, tags: ["sanity"] }),
    sanityFetch({ query: SEO_QUERY, params: { locale }, stega: false, tags: ["sanity"] }),
  ]);
  const { settings, hero, about, home, projects, testimonials } = data;

  // Fail loudly rather than serve a blank page: a failed build keeps the last deploy,
  // and a failed revalidation keeps serving the last good render.
  const missing = Object.entries({ settings, hero, about, home })
    .filter(([, doc]) => !doc)
    .map(([name]) => name);
  if (missing.length) {
    throw new Error(
      `Sanity content missing: ${missing.join(", ")}. Publish it in the Studio or run \`pnpm --dir studio seed\`.`,
    );
  }

  return (
    <>
      <JsonLd settings={seo} locale={locale} />
      <SkipLink />
      <SiteHeader settings={settings} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero hero={hero} />
        <About about={about} />
        <RecentFeed header={home?.projects ?? null} projects={projects} />
        <CtaBanner1 cta={home?.ctaPrimary ?? null} />
        <Testimonials header={home?.testimonials ?? null} testimonials={testimonials} />
        <CtaBanner2 cta={home?.ctaClosing ?? null} />
      </main>
      <Footer header={home?.contact ?? null} settings={settings} />
    </>
  );
}
