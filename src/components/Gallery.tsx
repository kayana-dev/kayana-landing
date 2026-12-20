"use client";

import { stegaClean } from "next-sanity";
import { useId } from "react";
import { useReveal } from "@/hooks/useScrollAnimation";
import { analyticsAttrs } from "@/lib/analytics";
import Button from "@/components/ui/Button";
import Headline from "@/components/ui/Headline";
import SanityImage from "@/components/ui/SanityImage";
import Section from "@/components/ui/Section";
import type { Project, ProjectsHeader } from "@/sanity/content";

export default function Gallery({
  header,
  projects,
}: {
  header: ProjectsHeader | null;
  projects: Project[];
}) {
  // 0: with many photos the section is far taller than the screen, so no share of it would fit
  const { ref } = useReveal({ threshold: 0 });
  const titleId = useId();

  return (
    <Section id="projects" ref={ref} labelledBy={titleId}>
      <h2 id={titleId} className="reveal type-title mb-12 md:w-1/2">
        <Headline value={header?.title} />
      </h2>

      {/* Columns keep every photo's own proportions, so sizes mix without cropping */}
      <div className="reveal columns-2 gap-2 md:columns-3" style={{ "--i": 1 } as React.CSSProperties}>
        {projects.map(({ _id, image }) => (
          <div key={_id} className="mb-2 break-inside-avoid">
            <SanityImage
              image={image}
              sizes="(max-width: 768px) 50vw, 33vw"
              className="h-auto w-full"
            />
          </div>
        ))}
      </div>

      {header?.ctaHref && header.ctaLabel && (
        <Button
          href={stegaClean(header.ctaHref)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10"
          analytics={analyticsAttrs("explore_more_click", {})}
        >
          {header.ctaLabel}
        </Button>
      )}
    </Section>
  );
}
