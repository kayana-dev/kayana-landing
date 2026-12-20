"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import Divider from "@/components/ui/Divider";
import Headline from "@/components/ui/Headline";
import Section from "@/components/ui/Section";
import { useReveal } from "@/hooks/useScrollAnimation";
import type { Testimonial, TestimonialsHeader } from "@/sanity/content";

export default function Testimonials({
  header,
  testimonials,
}: {
  header: TestimonialsHeader | null;
  testimonials: Testimonial[];
}) {
  const { ref } = useReveal({ threshold: 0.15 });
  const titleId = useId();
  const t = useTranslations("Testimonials");

  return (
    <Section id="testimonials" ref={ref} labelledBy={titleId}>
      <h2 id={titleId} className="reveal type-title">
        <Headline value={header?.title} />
      </h2>

      <Divider className="mt-12" />

      {/* Ruled columns — scroll horizontally past three. Focusable so keyboard users can
          scroll it, named apart from the section (axe landmark-unique); the inset outline
          keeps the focus ring inside the section's overflow clip */}
      <div
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region with no focusable children needs a tab stop (WCAG 2.1.1)
        tabIndex={0}
        role="region"
        aria-label={t("scroller")}
        className="scroll-x-container -mx-6 flex snap-x snap-mandatory scroll-px-6 overflow-x-auto px-6 focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink md:mx-0 md:scroll-px-0 md:px-0"
      >
        {testimonials.map((testimonial, i) => (
          <figure
            key={testimonial._id}
            className="reveal flex w-[85%] shrink-0 snap-start flex-col border-l border-ink py-10 pr-8 pl-6 first:border-l-0 first:pl-0 md:w-1/3 md:pr-10 md:pl-10"
            style={{ "--i": Math.min(i, 3) + 1 } as React.CSSProperties}
          >
            <blockquote className="flex-1">
              <p className="type-quote">&ldquo;{testimonial.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-8">
              <p className="type-caption">{testimonial.name}</p>
              <p className="type-caption text-graphite">{testimonial.occasion}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <Divider />
    </Section>
  );
}
