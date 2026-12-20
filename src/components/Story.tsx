"use client";

import { useId, type ReactNode } from "react";
import Photo, { type PhotoItem } from "@/components/ui/Photo";
import Section from "@/components/ui/Section";
import { useReveal } from "@/hooks/useScrollAnimation";

/** One client's session in four photos: wide, tall, tall, wide. */
export default function Story({ title, photos }: { title: ReactNode; photos: PhotoItem[] }) {
  const { ref } = useReveal({ threshold: 0.1 });
  const titleId = useId();

  return (
    <Section id="story" ref={ref} labelledBy={titleId} className="pt-0">
      <h2 id={titleId} className="reveal type-title mb-12 md:w-1/2">
        {title}
      </h2>

      <div
        className="reveal grid grid-cols-2 gap-2 md:grid-cols-3"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {photos.slice(0, 4).map((photo, i) => {
          const wide = i % 3 === 0;
          return (
            <Photo
              key={photo.key}
              photo={photo}
              fill
              aspect={wide ? 2 / 3 : 4 / 3}
              sizes={wide ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 50vw, 33vw"}
              className={wide ? "col-span-2 aspect-[3/2]" : "aspect-[3/4] md:aspect-auto"}
            />
          );
        })}
      </div>
    </Section>
  );
}
