"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import GiftBoxIcon from "@/components/gift2027/GiftBoxIcon";
import StoryPreviewModal from "@/components/gift2027/StoryPreviewModal";
import Button, { WhatsAppIcon } from "@/components/ui/Button";
import {
  buildGiftWhatsappHref,
  findGiftQuoteById,
  generateVisitorNumber,
  GIFT_2027_CONFIG,
  pickRandomGiftQuote,
  sanitizeCampaignSource,
  type GiftQuote,
} from "@/data/gift2027";
import { localePath } from "@/i18n/locales";
import type { Locale } from "@/i18n/routing";
import { analyticsAttrs, track } from "@/lib/analytics";
import {
  isInAppBrowser,
  isMobileDevice,
  renderGiftStoryCard,
  type RenderedStoryCard,
} from "@/lib/giftStoryCanvas";

type CampaignPhase = "idle" | "opening" | "revealed";

interface Gift2027ExperienceProps {
  siteName: string;
  whatsappNumber: string | null;
}

const STORAGE_EVENT = "kayana:gift2027:storage";

function subscribeGiftStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getStoredQuoteIdSnapshot(): string | null {
  try {
    return window.localStorage.getItem(GIFT_2027_CONFIG.STORAGE_KEY);
  } catch {
    return null;
  }
}

function getStoredVisitorIdSnapshot(): string | null {
  try {
    return window.localStorage.getItem(GIFT_2027_CONFIG.VISITOR_ID_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerNullSnapshot(): string | null {
  return null;
}

function persistQuoteId(quoteId: string) {
  try {
    window.localStorage.setItem(GIFT_2027_CONFIG.STORAGE_KEY, quoteId);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Private browsing or blocked storage — continue gracefully in memory
  }
}

function ensurePersistedVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(GIFT_2027_CONFIG.VISITOR_ID_STORAGE_KEY);
    if (existing) return existing;
    const created = generateVisitorNumber();
    window.localStorage.setItem(GIFT_2027_CONFIG.VISITOR_ID_STORAGE_KEY, created);
    window.dispatchEvent(new Event(STORAGE_EVENT));
    return created;
  } catch {
    return generateVisitorNumber();
  }
}

function readCampaignSource(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = sanitizeCampaignSource(params.get("src") || params.get("utm_source"));
    if (fromQuery) {
      window.sessionStorage.setItem(GIFT_2027_CONFIG.SOURCE_STORAGE_KEY, fromQuery);
      return fromQuery;
    }
    return sanitizeCampaignSource(
      window.sessionStorage.getItem(GIFT_2027_CONFIG.SOURCE_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

/**
 * Interactive New Year 2027 campaign experience for `/gift-2027`.
 * Full-bleed warm slow-shutter Kayana photograph with asymmetric editorial
 * typography set directly onto the frame (no boxed card chrome).
 */
export default function Gift2027Experience({
  siteName,
  whatsappNumber,
}: Gift2027ExperienceProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("Gift2027");

  const storedQuoteId = useSyncExternalStore(
    subscribeGiftStorage,
    getStoredQuoteIdSnapshot,
    getServerNullSnapshot,
  );
  const storedVisitorId = useSyncExternalStore(
    subscribeGiftStorage,
    getStoredVisitorIdSnapshot,
    getServerNullSnapshot,
  );
  const storedQuote = findGiftQuoteById(storedQuoteId);

  const [openingPhase, setOpeningPhase] = useState(false);
  const [sessionQuote, setSessionQuote] = useState<GiftQuote | null>(null);
  const [sessionVisitorId, setSessionVisitorId] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [storyStatus, setStoryStatus] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<RenderedStoryCard | null>(null);

  const openTimerRef = useRef<number | null>(null);
  const pageViewTrackedRef = useRef(false);

  const activeQuote = sessionQuote ?? storedQuote;
  const visitorId = storedVisitorId ?? sessionVisitorId;
  const phase: CampaignPhase = openingPhase ? "opening" : activeQuote ? "revealed" : "idle";
  const analyticsSource = source ?? "direct";
  const analyticsVisitorId = visitorId ?? "unknown";

  // Ensure a stable per-device/browser unique ID, read source attribution, and log page view once
  useEffect(() => {
    const resolvedSource = readCampaignSource();
    const resolvedVisitorId = ensurePersistedVisitorId();

    queueMicrotask(() => {
      if (resolvedSource) setSource(resolvedSource);
      setSessionVisitorId(resolvedVisitorId);
    });

    if (!pageViewTrackedRef.current) {
      pageViewTrackedRef.current = true;
      track("gift_page_view", {
        source: resolvedSource ?? "direct",
        visitorId: resolvedVisitorId,
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const openGift = useCallback(
    (isReroll = false) => {
      if (openingPhase) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delay = prefersReducedMotion ? 120 : 760;

      const nextQuote = pickRandomGiftQuote(isReroll ? activeQuote?.id : null);
      const activeVisitorId = ensurePersistedVisitorId();
      setSessionVisitorId(activeVisitorId);
      setStoryStatus(null);
      setPreviewCard(null);
      setOpeningPhase(true);

      openTimerRef.current = window.setTimeout(() => {
        setSessionQuote(nextQuote);
        persistQuoteId(nextQuote.id);
        setOpeningPhase(false);
        track("gift_opened", {
          source: analyticsSource,
          quoteId: nextQuote.id,
          visitorId: activeVisitorId,
          isReroll,
        });
      }, delay);
    },
    [activeQuote?.id, analyticsSource, openingPhase],
  );

  const triggerBrowserDownload = useCallback((card: RenderedStoryCard) => {
    const url = URL.createObjectURL(card.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = card.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, []);

  const handleSaveStory = useCallback(async () => {
    if (!activeQuote || isGeneratingStory) return;
    setIsGeneratingStory(true);
    setStoryStatus(null);

    try {
      const activeVisitorId = visitorId ?? ensurePersistedVisitorId();
      const card = await renderGiftStoryCard({
        quote: activeQuote.text[locale],
        visitorId: activeVisitorId,
        gloss: activeQuote.gloss[locale],
        anchorTitle: t("revealedAnchor"),
        locale,
        siteName,
        signatureText: t("signature"),
      });

      const file = new File([card.blob], card.filename, { type: "image/png" });
      const canShareFile =
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      if (canShareFile) {
        try {
          await navigator.share({
            files: [file],
            title: `${siteName} — ${t("metaTitle")}`,
          });
          track("gift_save_story", {
            source: analyticsSource,
            quoteId: activeQuote.id,
            visitorId: activeVisitorId,
            method: "share",
          });
          setStoryStatus(t("storySaved"));
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
      }

      if (isInAppBrowser() || isMobileDevice()) {
        setPreviewCard(card);
        track("gift_save_story", {
          source: analyticsSource,
          quoteId: activeQuote.id,
          visitorId: activeVisitorId,
          method: "preview",
        });
        return;
      }

      triggerBrowserDownload(card);
      track("gift_save_story", {
        source: analyticsSource,
        quoteId: activeQuote.id,
        visitorId: activeVisitorId,
        method: "download",
      });
      setStoryStatus(t("storySaved"));
    } catch {
      // Keep UI responsive on unexpected canvas errors
    } finally {
      setIsGeneratingStory(false);
    }
  }, [
    activeQuote,
    analyticsSource,
    isGeneratingStory,
    locale,
    siteName,
    t,
    triggerBrowserDownload,
    visitorId,
  ]);

  const homeHref = localePath(locale);
  const waHref = buildGiftWhatsappHref({
    whatsappNumber,
    locale,
    source,
    visitorId,
    promoCode: GIFT_2027_CONFIG.PROMO_CODE,
  });
  const spatialLines = t("spatialNote").split(". ");

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-ink text-paper">
      {/* ── Full-bleed warm slow-shutter photograph layer ── */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <Image
          src={GIFT_2027_CONFIG.BACKDROP_PHOTO.url}
          alt={GIFT_2027_CONFIG.BACKDROP_PHOTO.alt[locale]}
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center transition-transform duration-1000 ${
            phase === "opening"
              ? "gift-photo-release"
              : phase === "idle"
                ? "gift-photo-idle"
                : "scale-105"
          }`}
        />
        {/* Subtle horizontal slow-shutter light-echo layer */}
        <Image
          src={GIFT_2027_CONFIG.BACKDROP_PHOTO.url}
          alt=""
          fill
          sizes="100vw"
          className="gift-photo-echo object-cover object-center opacity-25 mix-blend-screen"
        />
        {/* Flat monochrome veil (DESIGN.md: flat veil only, never gradient scrims) */}
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            phase === "revealed" ? "bg-ink-pure/55" : "bg-ink-pure/45"
          }`}
        />
        {/* Brief warm exposure pulse during shutter release */}
        {phase === "opening" && (
          <div className="gift-shutter-flash absolute inset-0 bg-paper" />
        )}
      </div>

      {/* ── Foreground Editorial Frame ── */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-between px-6 py-6 sm:px-10 md:py-10">
        {/* Top quiet editorial margin */}
        <header className="flex items-baseline justify-between gap-4">
          <a
            href={homeHref}
            aria-label={t("homeAriaLabel")}
            className="link-underline type-subheading text-paper transition-opacity duration-200 hover:opacity-80"
          >
            {siteName}
          </a>
          <div className="flex items-baseline gap-3 text-right">
            <span className="type-meta text-paper/70">{GIFT_2027_CONFIG.DATE_STAMP}</span>
          </div>
        </header>

        {/* Main interactive photographic stage */}
        <main id="main" className="flex flex-1 flex-col justify-between pt-8 pb-2 sm:pt-10">
          {/* STATE A: Idle — let the warm slow-shutter portrait breathe */}
          {phase === "idle" && (
            <>
              {/* Upper open photographic area — tappable anywhere, with quiet spatial corner whisper */}
              <button
                type="button"
                onClick={() => openGift(false)}
                aria-label={t("openAriaLabel")}
                className="group relative flex flex-1 cursor-pointer flex-col items-end justify-start pt-4 text-right focus-visible:outline-none"
              >
                <span className="type-caption max-w-[13rem] text-paper/75 transition-opacity duration-400 group-hover:text-paper">
                  {spatialLines.map((line, i) => (
                    <span key={line} className="block">
                      {line}
                      {i < spatialLines.length - 1 ? "." : ""}
                    </span>
                  ))}
                </span>
              </button>

              {/* Lower asymmetric editorial invitation */}
              <section className="mt-auto w-full pt-8 pb-2">
                <p className="type-meta mb-3 text-paper/65">{t("badge")}</p>
                <h1 className="type-display max-w-lg text-balance text-paper">
                  {t.rich("headline", { em: (chunks) => <em>{chunks}</em> })}
                </h1>

                <div className="mt-6 flex flex-col gap-5 border-t border-paper/30 pt-5 sm:flex-row sm:items-end sm:justify-between">
                  <p className="type-caption max-w-xs text-paper/80">{t("subcopy")}</p>

                  <Button
                    variant="outline"
                    tone="ink"
                    icon={<GiftBoxIcon state="idle" />}
                    arrow
                    onClick={() => openGift(false)}
                    className="self-start sm:self-end"
                  >
                    {t("openButton")}
                  </Button>
                </div>
              </section>
            </>
          )}

          {/* STATE B: Opening — quiet shutter-release pause */}
          {phase === "opening" && (
            <div className="mt-auto flex items-center gap-3 pb-6">
              <GiftBoxIcon state="opening" className="h-5 w-5 text-paper/75" />
              <p role="status" aria-live="polite" className="type-meta text-paper/75">
                {t("openingStatus")}
              </p>
            </div>
          )}

          {/* STATE C: Revealed — asymmetric photo-zine note printed directly on the photograph */}
          {phase === "revealed" && activeQuote && (
            <>
              {/* Upper photographic breathing room with subtle unique device ID */}
              <div className="flex items-center justify-between pt-2">
                {visitorId ? (
                  <span
                    className="type-meta text-paper/55"
                    aria-label={t("visitorIdLabel", { id: visitorId })}
                  >
                    #{visitorId}
                  </span>
                ) : (
                  <span />
                )}
                <GiftBoxIcon state="open" className="h-5 w-5 text-paper/65" />
              </div>

              {/* Lower-left editorial keepsake typography (smaller, refined reading scale) */}
              <article className="mt-auto w-full pt-10 pb-2">
                <div
                  className="gift-note-enter flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
                  style={{ "--i": 0 } as CSSProperties}
                >
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <h1 className="type-title text-paper">{t("revealedAnchor")}</h1>
                    <span className="type-meta text-paper/70">{activeQuote.gloss[locale]}</span>
                  </div>
                  <span className="type-meta text-paper/85">
                    {t("promoLabel")} · {GIFT_2027_CONFIG.PROMO_CODE}
                  </span>
                </div>

                <blockquote
                  className="gift-note-enter type-body mt-4 max-w-md text-paper/95 sm:type-subheading"
                  style={{ "--i": 1 } as CSSProperties}
                >
                  {activeQuote.text[locale]}
                </blockquote>

                <div
                  className="gift-note-enter mt-5 flex items-baseline justify-between gap-3 border-t border-paper/30 pt-4"
                  style={{ "--i": 2 } as CSSProperties}
                >
                  <span className="type-caption text-paper/85">{t("signature")}</span>
                  <span className="type-meta text-paper/55">{GIFT_2027_CONFIG.SITE_DOMAIN}</span>
                </div>

                {/* Action Stack — WhatsApp booking CTA + IG Story export */}
                <div
                  className="gift-note-enter mt-5 flex flex-col items-start gap-3.5"
                  style={{ "--i": 3 } as CSSProperties}
                >
                  <Button
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="solid"
                    tone="ink"
                    icon={<WhatsAppIcon />}
                    className="w-full justify-center py-3.5 sm:w-auto"
                    analytics={analyticsAttrs("gift_claim_wa", {
                      source: analyticsSource,
                      quoteId: activeQuote.id,
                      visitorId: analyticsVisitorId,
                      promoCode: GIFT_2027_CONFIG.PROMO_CODE,
                    })}
                  >
                    {t("claimWhatsapp")}
                  </Button>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <Button
                      variant="link"
                      tone="ink"
                      onClick={handleSaveStory}
                      className="text-paper/90"
                    >
                      {isGeneratingStory ? t("generatingStory") : t("saveStory")}
                    </Button>

                    {GIFT_2027_CONFIG.ALLOW_REROLL && (
                      <button
                        type="button"
                        onClick={() => openGift(true)}
                        className="link-underline type-caption cursor-pointer text-paper/65 transition-colors hover:text-paper"
                      >
                        {t("rerollButton")}
                      </button>
                    )}
                  </div>

                  {storyStatus && (
                    <p role="status" aria-live="polite" className="type-meta text-paper/75">
                      {storyStatus}
                    </p>
                  )}
                </div>
              </article>
            </>
          )}
        </main>
      </div>

      {/* In-app browser 9:16 PNG preview fallback modal */}
      <StoryPreviewModal
        card={previewCard}
        onClose={() => setPreviewCard(null)}
        onDownload={() => {
          if (previewCard) {
            triggerBrowserDownload(previewCard);
            setStoryStatus(t("storySaved"));
          }
        }}
      />
    </div>
  );
}
