"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import Headline from "@/components/ui/Headline";
import SanityImage from "@/components/ui/SanityImage";
import { useReveal } from "@/hooks/useScrollAnimation";
import type { PhotoSection } from "@/sanity/content";

/** The team at work, as one strip of equal-height photos that scrolls sideways. */
export default function BehindTheScenes({ section }: { section: PhotoSection }) {
  const { ref } = useReveal({ threshold: 0.1 });
  const titleId = useId();
  const t = useTranslations("BehindTheScenes");

  return (
    <section
      id="behind-the-scenes"
      ref={ref}
      aria-labelledby={titleId}
      className="overflow-hidden bg-ink py-section text-paper"
    >
      <div className="container-page">
        <h2 id={titleId} className="reveal type-title mb-12">
          <Headline value={section.title} />
        </h2>
      </div>

      {/* Starts on the page's left edge and bleeds off the right, so the next photo peeks in */}
      <div
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region with no focusable children needs a tab stop (WCAG 2.1.1)
        tabIndex={0}
        role="region"
        aria-label={t("scroller")}
        className="reveal scroll-x-container flex h-72 gap-2 overflow-x-auto px-6 focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-paper md:h-[30rem] md:px-[max(4rem,calc((100vw-80rem)/2+4rem))]"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {section.photos?.map((photo) => (
          <div key={photo._key} className="h-full shrink-0">
            <SanityImage
              image={photo}
              sizes="(max-width: 768px) 27rem, 45rem"
              className="h-full w-auto max-w-none"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
