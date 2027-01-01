import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { GIFT_2027_CONFIG } from "@/data/gift2027";
import { routing } from "@/i18n/routing";

export const alt = "Kayana Moment — New Year Gift 2027";
// 1.91:1 kept compact so WhatsApp & IG DM link previews stay well under 600 KB
export const size = { width: 960, height: 504 };
export const contentType = "image/png";

const INK = "#0a0a0a";
const PAPER = "#ffffff";
const VEIL = "rgba(0, 0, 0, 0.45)";

const font = (file: string) => readFile(join(process.cwd(), "src/app/fonts", file));

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [roman, italic] = await Promise.all([
    font("Fraunces-Roman-Display.ttf"),
    font("Fraunces-Italic-Display.ttf"),
  ]);

  const isEn = locale === "en";
  const headlineLead = isEn ? "A small keepsake for" : "Sebuah kado kecil untuk";
  const headlineAccent = isEn ? "early 2027." : "awal 2027.";
  const photoUrl = `${GIFT_2027_CONFIG.BACKDROP_PHOTO.url}?w=${size.width}&h=${size.height}&fit=crop&q=80`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: INK,
          color: PAPER,
          fontFamily: "Fraunces",
        }}
      >
        <img
          alt=""
          src={photoUrl}
          width={size.width}
          height={size.height}
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />
        <div style={{ position: "absolute", inset: 0, backgroundColor: VEIL }} />

        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "44px 52px",
          }}
        >
          {/* Top editorial margin */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              fontSize: 22,
              color: "rgba(255, 255, 255, 0.85)",
            }}
          >
            <span>Kayana Moment</span>
            <span style={{ fontSize: 18, color: "rgba(255, 255, 255, 0.68)" }}>
              {GIFT_2027_CONFIG.DATE_STAMP}
            </span>
          </div>

          {/* Lower-left headline echoing editorial photo-zine composition */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 620 }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 64, lineHeight: 1.02 }}>
              <span>{headlineLead}</span>
              <span style={{ fontStyle: "italic" }}>{headlineAccent}</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 28,
                paddingTop: 18,
                borderTop: "1px solid rgba(255, 255, 255, 0.3)",
                fontSize: 18,
                color: "rgba(255, 255, 255, 0.72)",
                width: 856,
              }}
            >
              <span>{GIFT_2027_CONFIG.CAMPAIGN_URL_LABEL}</span>
              <span>{GIFT_2027_CONFIG.PROMO_CODE}</span>
            </div>
          </div>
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
