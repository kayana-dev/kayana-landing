"use client";

import { stegaClean } from "next-sanity";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import Headline from "@/components/ui/Headline";
import Pill from "@/components/ui/Pill";
import SanityImage from "@/components/ui/SanityImage";
import Section from "@/components/ui/Section";
import { useReveal } from "@/hooks/useScrollAnimation";
import { analyticsAttrs } from "@/lib/analytics";
import { whatsappHref, type Album, type AlbumsContent, type Settings } from "@/sanity/content";

/** Albums are square; the Studio's size field is the length of one side. */
const DEFAULT_SIZE_CM = 25;

/**
 * The printed albums: each one's cover next to an open spread, drawn to the same scale
 * (the cover column is half the spread's width, so both are the same height), with
 * hairline dimension rules giving the real size.
 */
export default function Albums({
  section,
  settings,
}: {
  section: AlbumsContent;
  settings: Settings | null;
}) {
  const { ref } = useReveal({ threshold: 0.1 });
  const titleId = useId();
  const t = useTranslations("Albums");
  const tSoon = useTranslations("ComingSoon");
  const [active, setActive] = useState(0);

  const albums = section.items ?? [];
  const current = active < albums.length ? active : 0;
  const size = stegaClean(section.size) ?? DEFAULT_SIZE_CM;
  const orderHref = whatsappHref(settings, t("whatsappMessage", { size }));

  return (
    <Section id="albums" ref={ref} labelledBy={titleId}>
      <div className="reveal mb-12 grid gap-8 md:grid-cols-12 md:items-end">
        <h2 id={titleId} className="type-title md:col-span-7">
          <Headline value={section.title} />
        </h2>
        <div className="flex flex-col items-start gap-6 md:col-span-5 md:pb-2">
          {section.body && <p className="type-body max-w-sm text-graphite">{section.body}</p>}
          {orderHref && section.ctaLabel && (
            <Button
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              analytics={analyticsAttrs("album_order_click", {})}
            >
              {section.ctaLabel}
            </Button>
          )}
        </div>
      </div>

      {/* 1fr / 2fr: a square cover and a 2:1 spread come out the same height */}
      <div
        className="reveal grid gap-x-8 gap-y-6 md:grid-cols-[1fr_2fr]"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <figure>
          <Dimension label={t("length", { size })} />
          <Stack albums={albums} active={current}>
            {(album) => <Cover album={album} />}
          </Stack>
          <figcaption className="sr-only">{t("coverCaption", { size })}</figcaption>
        </figure>

        <figure>
          <Dimension label={t("length", { size: size * 2 })} />
          <Stack albums={albums} active={current}>
            {(album) => <Spread album={album} />}
          </Stack>
          <figcaption className="sr-only">{t("spreadCaption", { size: size * 2 })}</figcaption>
        </figure>

        {albums.length > 1 && (
          <div role="group" aria-label={t("choose")} className="flex items-start gap-3">
            {albums.map((album, i) => (
              <button
                key={album._key}
                type="button"
                aria-pressed={i === current}
                aria-label={t("album", { n: i + 1 })}
                onClick={() => setActive(i)}
                className={`size-14 border p-0.5 transition-opacity duration-200 motion-reduce:transition-none ${
                  i === current ? "border-ink" : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <span className="relative block size-full overflow-hidden">
                  <SanityImage image={album.cover} alt="" fill aspect={1} sizes="56px" className="object-cover" />
                </span>
              </button>
            ))}
          </div>
        )}

        {section.makerNote && (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4 md:col-start-2">
            <Pill>{tSoon("label")}</Pill>
            <p className="type-caption text-graphite">{section.makerNote}</p>
          </div>
        )}
      </div>
    </Section>
  );
}

/** Every album rendered in place, so switching cross-fades instead of reloading. */
function Stack({
  albums,
  active,
  children,
}: {
  albums: Album[];
  active: number;
  children: (album: Album) => React.ReactNode;
}) {
  return (
    <div className="grid">
      {albums.map((album, i) => (
        <div
          key={album._key}
          aria-hidden={i !== active}
          className={`col-start-1 row-start-1 transition-opacity duration-400 motion-reduce:transition-none ${
            i === active ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {children(album)}
        </div>
      ))}
    </div>
  );
}

/** The cover, photo printed edge to edge, with a hinge groove near the spine. */
function Cover({ album }: { album: Album }) {
  return (
    <div className="relative aspect-square overflow-hidden outline-1 -outline-offset-1 outline-ink/10">
      <SanityImage
        image={album.cover}
        fill
        aspect={1}
        sizes="(max-width: 768px) 100vw, 26rem"
        className="object-cover"
      />
      <span aria-hidden="true" className="absolute inset-y-0 left-[5%] w-px bg-ink-pure/25" />
      <span aria-hidden="true" className="absolute inset-y-0 left-[calc(5%+1px)] w-px bg-paper/20" />
    </div>
  );
}

/** The album lying open: a full-bleed left page and a matted portrait on the right. */
function Spread({ album }: { album: Album }) {
  return (
    <div className="relative grid aspect-[2/1] grid-cols-2 bg-paper outline-1 -outline-offset-1 outline-ink/10">
      <div className="relative overflow-hidden">
        <SanityImage
          image={album.left}
          fill
          aspect={1}
          sizes="(max-width: 768px) 50vw, 26rem"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-center">
        <div className="relative aspect-[3/4] h-3/4">
          <SanityImage
            image={album.right}
            fill
            aspect={4 / 3}
            sizes="(max-width: 768px) 30vw, 15rem"
            className="object-cover"
          />
        </div>
      </div>
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-ink/15" />
    </div>
  );
}

/** A drafting-style dimension rule: |——— 25 cm ———| */
function Dimension({ label }: { label: string }) {
  return (
    <div aria-hidden="true" className="type-meta mb-3 flex items-center gap-3 text-graphite">
      <span className="h-3 w-px bg-graphite" />
      <span className="-ml-3 h-px flex-1 bg-graphite" />
      <span>{label}</span>
      <span className="-mr-3 h-px flex-1 bg-graphite" />
      <span className="h-3 w-px bg-graphite" />
    </div>
  );
}
