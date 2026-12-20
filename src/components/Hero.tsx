"use client";

import { useId } from "react";
import BookingButton from "@/components/ui/BookingButton";
import Headline from "@/components/ui/Headline";
import SanityImage from "@/components/ui/SanityImage";
import type { HeroContent, SanityImageValue, Settings } from "@/sanity/content";
import { croppedDimensions } from "@/sanity/image";

export default function Hero({
  hero,
  settings,
}: {
  hero: HeroContent | null;
  settings: Settings | null;
}) {
  const titleId = useId();
  const [left, middle, right] = hero?.cutouts ?? [];

  return (
    <section
      id="home"
      aria-labelledby={titleId}
      className="relative h-[100svh] w-full overflow-hidden bg-ink text-paper"
    >
      {/* Static background image */}
      <SanityImage
        image={hero?.background}
        alt=""
        fill
        loading="eager"
        fetchPriority="low"
        sizes="100vw"
        className="anim-fade object-cover"
      />

      {/* Ink overlay for text legibility */}
      <div className="absolute inset-0 bg-ink-pure/30" />

      {/* ── Hero content: two-column layout ── */}
      <div className="relative z-10 flex h-full w-full flex-col md:flex-row">
        {/* Left column. On phones the button drops to the bottom edge, within thumb reach */}
        <div className="relative z-30 flex h-full w-full flex-col px-6 pt-28 pb-8 md:w-1/2 md:justify-end md:px-16 md:pb-20 lg:w-[45%] lg:pr-10 lg:pl-20">
          <h1
            id={titleId}
            className="anim-rise type-display text-center md:text-left"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <Headline value={hero?.headline} />
          </h1>

          {hero?.subline && (
            <p className="type-body mt-4 text-center text-paper/80 md:mt-6 md:text-left">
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

        {/* Right column — person assets. Shorter on portrait tablets, where full-height
            cutouts would be wider than the column and cover each other; on short phones they
            leave room for the headline */}
        <div className="pointer-events-none absolute right-0 bottom-0 h-[min(55%,calc(100svh-20.5rem))] w-full md:relative md:h-full md:w-1/2 md:portrait:h-3/5 md:portrait:self-end lg:w-[55%]">
          {/* Middle — largest, lowest z. The LCP element, so it preloads */}
          <div className="absolute bottom-0 left-1/2 z-10 h-full -translate-x-1/2">
            <SanityImage
              image={middle}
              preload
              fetchPriority="high"
              sizes={cutoutSizes(middle, 1)}
              className="anim-person h-full w-auto max-w-none"
              style={{ "--i": 1 } as React.CSSProperties}
            />
          </div>

          {/* Left — higher z */}
          <div className="absolute bottom-0 left-0 z-20 h-[70%]">
            <SanityImage
              image={left}
              loading="eager"
              fetchPriority="low"
              sizes={cutoutSizes(left, 0.7)}
              className="anim-person h-full w-auto"
              style={{ "--i": 3 } as React.CSSProperties}
            />
          </div>

          {/* Right — higher z */}
          <div className="absolute right-0 bottom-0 z-20 h-[70%]">
            <SanityImage
              image={right}
              loading="eager"
              fetchPriority="low"
              sizes={cutoutSizes(right, 0.7)}
              className="anim-person h-full w-auto"
              style={{ "--i": 5 } as React.CSSProperties}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Cutouts are height-driven: the column is 55% of the viewport on mobile and
 * full height from md, and `scale` is the cutout's share of that column.
 * Rendered width = height × the cutout's width/height ratio.
 */
function cutoutSizes(image: SanityImageValue | undefined, scale: number) {
  const dimensions = image && croppedDimensions(image);
  const ratio = dimensions ? dimensions.width / dimensions.height : 1;
  const vh = (columnHeight: number) => `${Math.round(100 * columnHeight * scale * ratio)}vh`;
  return `(min-width: 768px) ${vh(1)}, ${vh(0.55)}`;
}
