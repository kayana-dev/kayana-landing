import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";
import { croppedDimensions, urlFor } from "@/sanity/image";
import { sanityFetch } from "@/sanity/live";
import { HOME_PAGE_QUERY } from "@/sanity/queries";

// Default share image, built from the hero content. The Studio's "Share image" replaces it
// (see generateMetadata in page.tsx).
export const alt = "Kayana Moment, graduation photography";
// 1.91:1 like the usual 1200×630, but smaller: WhatsApp skips preview images over 600 KB
export const size = { width: 960, height: 504 };
export const contentType = "image/png";

// ImageResponse can't read the CSS tokens; values match paper / ink-pure in globals.css
const PAPER = "#ffffff";
const VEIL = "rgba(0, 0, 0, 0.3)";

const font = (file: string) => readFile(join(process.cwd(), "src/app/fonts", file));

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Runs as a route handler, where next/root-params (and so getLocale) isn't available
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [{ data }, roman, italic] = await Promise.all([
    sanityFetch({ query: HOME_PAGE_QUERY, params: { locale }, stega: false, tags: ["sanity"] }),
    font("Fraunces-Roman-Display.ttf"),
    font("Fraunces-Italic-Display.ttf"),
  ]);
  const { hero, settings } = data;

  const background = hero?.background?.asset ? hero.background : null;
  const person = hero?.cutouts?.[1]?.asset ? hero.cutouts[1] : null;
  const personSize = person && croppedDimensions(person);
  const personWidth = personSize
    ? Math.round((size.height * personSize.width) / personSize.height)
    : 0;

  // Flex children can't share a text line, so each word is its own item and wraps
  const words = (hero?.headline?.[0]?.children ?? []).flatMap((span) =>
    (span.text ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((text) => ({ text, italic: span.marks?.includes("em") ?? false })),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0a0a0a",
          color: PAPER,
          fontFamily: "Fraunces",
        }}
      >
        {background && (
          <img
            alt=""
            src={urlFor(background).size(size.width, size.height).fit("crop").format("jpg").url()}
            width={size.width}
            height={size.height}
            style={{ position: "absolute", top: 0, left: 0 }}
          />
        )}
        <div style={{ position: "absolute", inset: 0, backgroundColor: VEIL }} />
        {person && personWidth > 0 && (
          <img
            alt=""
            src={urlFor(person).height(size.height).format("png").url()}
            width={personWidth}
            height={size.height}
            style={{ position: "absolute", right: 38, bottom: 0 }}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 576,
            padding: 51,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 74, lineHeight: 1.05 }}>
            {words.map((word, i) => (
              <span
                key={i}
                style={{ marginRight: 18, fontStyle: word.italic ? "italic" : "normal" }}
              >
                {word.text}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 32 }}>{settings?.siteName}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: roman, style: "normal", weight: 400 },
        { name: "Fraunces", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
