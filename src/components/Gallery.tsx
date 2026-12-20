"use client";

import { stegaClean } from "next-sanity";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useReveal } from "@/hooks/useScrollAnimation";
import { analyticsAttrs } from "@/lib/analytics";
import Button from "@/components/ui/Button";
import Headline from "@/components/ui/Headline";
import Pill from "@/components/ui/Pill";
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
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const titleId = useId();
  const t = useTranslations("Projects");

  // null shows every project
  // Category titles carry invisible edit markers in preview — compare the clean text
  const filters = [null, ...new Set(projects.map((project) => stegaClean(project.category) ?? ""))];
  const visibleProjects =
    activeFilter === null
      ? projects
      : projects.filter((project) => stegaClean(project.category) === activeFilter);

  return (
    <Section id="projects" ref={ref} labelledBy={titleId}>
      <div className="reveal mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h2 id={titleId} className="type-title md:w-1/2">
          <Headline value={header?.title} />
        </h2>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Pill
              key={filter ?? ""}
              active={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
              // Count filter changes, not repeat clicks on the active one
              analytics={
                filter === null || filter === activeFilter
                  ? undefined
                  : analyticsAttrs("project_filter", { category: filter })
              }
            >
              {filter ?? t("all")}
            </Pill>
          ))}
        </div>
      </div>

      {/* Columns keep every photo's own proportions, so sizes mix without cropping */}
      <div className="reveal columns-2 gap-2 md:columns-3" style={{ "--i": 1 } as React.CSSProperties}>
        {visibleProjects.map((project) => (
          <SanityImage
            key={project._id}
            image={project.image}
            className="mb-2 h-auto w-full break-inside-avoid"
            sizes="(max-width: 768px) 50vw, 33vw"
          />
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
