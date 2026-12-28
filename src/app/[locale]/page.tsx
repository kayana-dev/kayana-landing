import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import SkipLink from "@/components/ui/SkipLink";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Story from "@/components/Story";
import BehindTheScenes from "@/components/BehindTheScenes";
import Selection from "@/components/Selection";
import Albums from "@/components/Albums";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { languageAlternates, LOCALES, localePath } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { sanityFetch } from "@/sanity/live";
import { HOME_PAGE_QUERY, SEO_QUERY } from "@/sanity/queries";

/** Fewer photos than this look like a placeholder, so the gallery stays off the page. */
const MIN_GALLERY_PHOTOS = 6;

/** The story grid is built for exactly this many. */
const STORY_PHOTOS = 4;

/** The selection demo is a 3 × 2 grid. */
const SELECTION_PHOTOS = 6;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { data } = await sanityFetch({
    query: SEO_QUERY,
    params: { locale },
    stega: false,
    tags: ["sanity"],
  });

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
  const { settings, hero, home, projects, testimonials } = data;

  // Fail loudly rather than serve a blank page: a failed build keeps the last deploy,
  // and a failed revalidation keeps serving the last good render.
  const missing = Object.entries({ settings, hero, home })
    .filter(([, doc]) => !doc)
    .map(([name]) => name);
  if (missing.length) {
    throw new Error(
      `Sanity content missing: ${missing.join(", ")}. Publish it in the Studio or run \`pnpm --dir studio seed\`.`,
    );
  }

  // A section without enough content stays off the page
  const hasGallery = projects.length >= MIN_GALLERY_PHOTOS;
  const hasTestimonials = testimonials.length > 0;
  const { story, behindTheScenes, selection, albums } = home ?? {};
  const hasSelection = selection?.photos?.length === SELECTION_PHOTOS;
  const hasAlbums = !!albums?.items?.length;

  return (
    <>
      <JsonLd settings={seo} locale={locale} />
      <SkipLink />
      <SiteHeader
        settings={settings}
        hasGallery={hasGallery}
        hasTestimonials={hasTestimonials}
        hasAlbums={hasAlbums}
      />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero hero={hero} settings={settings} />
        {hasGallery && <Gallery header={home?.projects ?? null} projects={projects} />}
        {story?.photos?.length === STORY_PHOTOS && <Story story={story} />}
        {!!behindTheScenes?.photos?.length && <BehindTheScenes section={behindTheScenes} />}
        {hasSelection && selection && <Selection section={selection} />}
        {hasAlbums && albums && <Albums section={albums} settings={settings} />}
        {hasTestimonials && (
          <Testimonials header={home?.testimonials ?? null} testimonials={testimonials} />
        )}
      </main>
      <Footer header={home?.contact ?? null} settings={settings} />
    </>
  );
}
