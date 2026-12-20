"use client";

import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import Photo, { type PhotoItem } from "@/components/ui/Photo";
import { useReveal } from "@/hooks/useScrollAnimation";

/** The team at work, as one strip of equal-height photos that scrolls sideways. */
export default function BehindTheScenes({
  title,
  photos,
}: {
  title: ReactNode;
  photos: PhotoItem[];
}) {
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
          {title}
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
        {photos.map((photo) => (
          <Photo
            key={photo.key}
            photo={photo}
            sizes="(max-width: 768px) 27rem, 45rem"
            className="h-full shrink-0"
            imageClassName="h-full w-auto max-w-none"
          />
        ))}
      </div>
    </section>
  );
}
