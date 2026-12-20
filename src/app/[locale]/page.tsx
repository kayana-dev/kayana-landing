import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import SkipLink from "@/components/ui/SkipLink";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Gallery, { type GalleryPhoto } from "@/components/Gallery";
import Story from "@/components/Story";
import BehindTheScenes from "@/components/BehindTheScenes";
import Headline from "@/components/ui/Headline";
import type { PhotoItem } from "@/components/ui/Photo";
import {
  DUMMY_GALLERY,
  DUMMY_STORY,
  DUMMY_TEAM,
  DUMMY_TITLES,
  SHOW_DUMMY_PHOTOS,
  type DummyPhoto,
} from "@/lib/dummy-photos";
import type { SanityImageValue } from "@/sanity/content";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import { languageAlternates, LOCALES, localePath } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { sanityFetch } from "@/sanity/live";
import { HOME_PAGE_QUERY, SEO_QUERY } from "@/sanity/queries";

/** Fewer photos than this look like a placeholder, so the gallery stays off the page. */
const MIN_GALLERY_PHOTOS = 6;

const realPhotos = (images: (SanityImageValue & { _key: string })[] | null | undefined): PhotoItem[] =>
  (images ?? []).map((image) => ({ key: image._key, image }));
const dummyPhotos = (photos: DummyPhoto[]): PhotoItem[] =>
  photos.map((dummy) => ({ key: dummy.src, dummy }));

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { data } = await sanityFetch({ query: SEO_QUERY, params: { locale }, stega: false });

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
    sanityFetch({ query: HOME_PAGE_QUERY, params: { locale } }),
    sanityFetch({ query: SEO_QUERY, params: { locale }, stega: false }),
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

  // Real photos win; dummies only stand in for a section that has too few of them
  const galleryIsReal = projects.length >= MIN_GALLERY_PHOTOS;
  const storyIsReal = home?.story?.photos?.length === 4;
  const teamIsReal = !!home?.behindTheScenes?.photos?.length;
  const hasGallery = galleryIsReal || SHOW_DUMMY_PHOTOS;
  const galleryPhotos: GalleryPhoto[] = galleryIsReal
    ? projects.map(({ _id, image, category }) => ({ key: _id, image: image ?? undefined, category }))
    : DUMMY_GALLERY.map(({ photo, category }) => ({
        key: photo.src,
        dummy: photo,
        category: category[locale],
      }));

  return (
    <>
      <JsonLd settings={seo} locale={locale} />
      <SkipLink />
      <SiteHeader settings={settings} hasGallery={hasGallery} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero hero={hero} settings={settings} />
        {hasGallery && (
          <Gallery
            title={
              galleryIsReal ? <Headline value={home?.projects?.title} /> : DUMMY_TITLES.gallery[locale]
            }
            header={home?.projects ?? null}
            photos={galleryPhotos}
          />
        )}
        {(storyIsReal || SHOW_DUMMY_PHOTOS) && (
          <Story
            title={storyIsReal ? <Headline value={home?.story?.title} /> : DUMMY_TITLES.story[locale]}
            photos={storyIsReal ? realPhotos(home?.story?.photos) : dummyPhotos(DUMMY_STORY)}
          />
        )}
        {(teamIsReal || SHOW_DUMMY_PHOTOS) && (
          <BehindTheScenes
            title={
              teamIsReal ? (
                <Headline value={home?.behindTheScenes?.title} />
              ) : (
                DUMMY_TITLES.team[locale]
              )
            }
            photos={teamIsReal ? realPhotos(home?.behindTheScenes?.photos) : dummyPhotos(DUMMY_TEAM)}
          />
        )}
        <Testimonials header={home?.testimonials ?? null} testimonials={testimonials} />
      </main>
      <Footer header={home?.contact ?? null} settings={settings} />
    </>
  );
}
