"use client";

import { useId } from "react";
import Headline from "@/components/ui/Headline";
import SanityImage from "@/components/ui/SanityImage";
import Section from "@/components/ui/Section";
import { useReveal } from "@/hooks/useScrollAnimation";
import type { PhotoSection } from "@/sanity/content";

/** One client's session in four photos: wide, tall, tall, wide. */
export default function Story({ story }: { story: PhotoSection }) {
  const { ref } = useReveal({ threshold: 0.1 });
  const titleId = useId();

  return (
    <Section id="story" ref={ref} labelledBy={titleId} className="pt-0">
      <h2 id={titleId} className="reveal type-title mb-12 md:w-1/2">
        <Headline value={story.title} />
      </h2>

      <div
        className="reveal grid grid-cols-2 gap-2 md:grid-cols-3"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {story.photos?.map((photo, i) => {
          const wide = i % 3 === 0;
          return (
            <div
              key={photo._key}
              className={`relative overflow-hidden ${
                wide ? "col-span-2 aspect-[3/2]" : "aspect-[3/4] md:aspect-auto"
              }`}
            >
              <SanityImage
                image={photo}
                fill
                aspect={wide ? 2 / 3 : 4 / 3}
                sizes={wide ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 50vw, 33vw"}
                className="object-cover"
              />
            </div>
          );
        })}
      </div>
    </Section>
  );
}
