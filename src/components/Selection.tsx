"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import Headline from "@/components/ui/Headline";
import Pill from "@/components/ui/Pill";
import Section from "@/components/ui/Section";
import SelectionDemo from "@/components/SelectionDemo";
import { useReveal } from "@/hooks/useScrollAnimation";
import type { SelectionContent } from "@/sanity/content";

/** Online photo selection, not launched yet: a coming-soon tag and a demo of how it works. */
export default function Selection({ section }: { section: SelectionContent }) {
  const { ref } = useReveal({ threshold: 0.1 });
  const titleId = useId();
  const tSoon = useTranslations("ComingSoon");

  return (
    <Section id="photo-selection" ref={ref} labelledBy={titleId}>
      <div className="reveal mb-12 grid gap-8 md:grid-cols-12 md:items-end">
        <h2 id={titleId} className="type-title md:col-span-7">
          <Headline value={section.title} />
        </h2>
        <div className="flex flex-col items-start gap-6 md:col-span-5 md:pb-2">
          <Pill>{tSoon("label")}</Pill>
          {section.body && <p className="type-body max-w-sm text-graphite">{section.body}</p>}
        </div>
      </div>

      <div className="reveal" style={{ "--i": 1 } as React.CSSProperties}>
        <SelectionDemo photos={section.photos ?? []} />
      </div>
    </Section>
  );
}
