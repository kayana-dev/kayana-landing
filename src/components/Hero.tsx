import BookingButton from "@/components/ui/BookingButton";
import Headline from "@/components/ui/Headline";
import SanityImage from "@/components/ui/SanityImage";
import type { HeroContent, Settings } from "@/sanity/content";
import { croppedDimensions } from "@/sanity/image";

const TITLE_ID = "hero-title";

/** One full-screen photo. The Studio hotspot decides which part stays in view on each screen. */
export default function Hero({
  hero,
  settings,
}: {
  hero: HeroContent | null;
  settings: Settings | null;
}) {
  const photo = hero?.photo;
  const size = photo && croppedDimensions(photo);
  // On screens taller than the photo, it is as wide as the screen height needs, not 100vw
  const coverWidth = size ? `max(100vw, ${Math.round((100 * size.width) / size.height)}vh)` : "100vw";

  return (
    <section
      id="home"
      aria-labelledby={TITLE_ID}
      className="relative h-[100svh] w-full overflow-hidden bg-ink text-paper"
    >
      {/* The LCP element, so it preloads and has no entrance animation */}
      <SanityImage
        image={photo}
        fill
        preload
        fetchPriority="high"
        sizes={coverWidth}
        className="object-cover"
      />
      {/* Darker on phones, where the headline crosses the photo's bright areas */}
      <div className="absolute inset-0 bg-ink-pure/45 md:bg-ink-pure/30" />

      {/* On phones the text sits above the person and the button drops within thumb reach */}
      <div className="relative flex h-full w-full flex-col px-6 pt-28 pb-8 md:w-1/2 md:justify-end md:px-16 md:pb-20 lg:w-[45%] lg:pr-10 lg:pl-20">
        <h1 id={TITLE_ID} className="anim-rise type-display text-center text-balance md:text-left">
          <Headline value={hero?.headline} />
        </h1>

        {hero?.subline && (
          <p className="type-body mt-4 text-center md:mt-6 md:text-left">
            {hero.subline}
          </p>
        )}

        <BookingButton
          settings={settings}
          placement="hero"
          tone="ink"
          className="mt-auto justify-center md:mt-8 md:self-start"
        />
      </div>
    </section>
  );
}
