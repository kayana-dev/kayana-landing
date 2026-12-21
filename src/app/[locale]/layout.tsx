import type { Metadata, Viewport } from "next";
import { VisualEditing } from "next-sanity/visual-editing";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { draftMode } from "next/headers";
import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import Analytics from "@/components/Analytics";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import { SanityLive } from "@/sanity/live";
import "../globals.css";

// Display serif — self-hosted latin subset, wght 100–300 + opsz 24–144 (see
// scripts/fonts/build-fraunces.sh). Used by type-display / type-title / type-quote.
const fraunces = localFont({
  src: [
    { path: "../fonts/Fraunces-Roman.woff2", weight: "100 300", style: "normal" },
    { path: "../fonts/Fraunces-Italic.woff2", weight: "100 300", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// Interface sans — weights 300/400 only (see DESIGN.md)
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400"],
});

// Metadata mono — eyebrows, pills, counters. Deferred, not removed: no preload (nothing mono is
// above the fold on mobile), so it's still fetched once the CSS uses it, just not competing at start
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

// Only the known locales exist; anything else in the first segment is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Defaults for every route; the home page overrides them from Site settings
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("title"), template: "%s — Kayana Moment" },
    description: t("description"),
  };
}

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const isDraft = (await draftMode()).isEnabled;

  return (
    // The inline script adds .js before paint so .reveal content stays visible without JS
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body
        className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        {isDraft && <SanityLive />}
        {isDraft ? <VisualEditing /> : <Analytics />}
      </body>
    </html>
  );
}
