import type { Locale } from "@/i18n/routing";

export interface GiftQuote {
  id: string;
  /** Editorial archive index printed on the photo frame, e.g. "01" */
  number: string;
  /** Short poetic title / gloss paired with the quote (echoing editorial photo-zine layouts) */
  gloss: Record<Locale, string>;
  text: Record<Locale, string>;
}

/**
 * Campaign configuration for `/gift-2027`.
 * Swap `BACKDROP_PHOTO` with your final curated slow-shutter photograph whenever ready.
 *
 * Ideal source photo specification:
 * - Portrait 2:3 or 9:16 (min 1600×2400px)
 * - Warm natural / tungsten light with organic slow-shutter motion blur (1/4s–1/15s)
 * - Darker negative space along the lower third or left edge so white editorial type breathes naturally
 */
export const GIFT_2027_CONFIG = {
  /** Promo code printed quietly in the revealed frame metadata and prefilled in WhatsApp. */
  PROMO_CODE: "NEWYEAR27",

  /** Editorial date stamp displayed in the photo corner. */
  DATE_STAMP: "01.01.2027",

  /**
   * Default backdrop photograph from Kayana's published Sanity portfolio:
   * `GAA06064.jpg` — authentic warm slow-shutter graduation portrait.
   * Replace `url` with a local `/images/...` path or another Sanity CDN URL to update.
   */
  BACKDROP_PHOTO: {
    url: "https://cdn.sanity.io/images/ovo94io9/production/e83d9bf7cabca12cc0758739537c62f0ab3b4a90-3000x4500.jpg",
    storyUrl:
      "https://cdn.sanity.io/images/ovo94io9/production/e83d9bf7cabca12cc0758739537c62f0ab3b4a90-3000x4500.jpg?w=1200&h=2133&fit=crop&q=85",
    alt: {
      id: "Potret wisuda slow-shutter hangat oleh Kayana Moment",
      en: "Warm slow-shutter graduation portrait by Kayana Moment",
    } satisfies Record<Locale, string>,
  },

  /**
   * Fallback WhatsApp number (international format without `+` or spaces, e.g. "6281234567890").
   * `/gift-2027` prioritizes `siteSettings.whatsappNumber` from Sanity Studio first,
   * then `NEXT_PUBLIC_WHATSAPP_NUMBER`, and finally this fallback.
   */
  WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890",

  /** Quiet promo validity line beneath the revealed note. Set to "" to hide. */
  CAMPAIGN_DEADLINE_TEXT: {
    id: "Early bird sesi Wisuda 2027 · kuota terbatas",
    en: "2027 Graduation early bird · limited slots",
  } satisfies Record<Locale, string>,

  /**
   * When `false` (default), each visitor's revealed quote stays persisted in localStorage.
   * Set to `true` to show a quiet action allowing visitors to draw another note.
   */
  ALLOW_REROLL: false,

  /** LocalStorage key for persisting the visitor's revealed quote ID. */
  STORAGE_KEY: "kayana_gift_2027_quote_id",

  /** LocalStorage key for persisting a unique 4-digit device/browser serial number. */
  VISITOR_ID_STORAGE_KEY: "kayana_gift_2027_visitor_id",

  /** SessionStorage key for keeping UTM / `?src=` attribution across navigation. */
  SOURCE_STORAGE_KEY: "kayana_gift_2027_source",

  /** Subtle domain watermark printed on the photo frame and 9:16 Story PNG. */
  SITE_DOMAIN: "kayanamoment.com",

  /** Shareable campaign path printed quietly in the 9:16 IG Story footer. */
  CAMPAIGN_URL_LABEL: "kayanamoment.com/gift-2027",
} as const;

/**
 * Starter pool of 10 warm, shareable New Year 2027 & graduation notes.
 * Written with restraint and intimacy so visitors genuinely want to share them to IG Stories.
 */
export const GIFT_2027_QUOTES: readonly GiftQuote[] = [
  {
    id: "2027-01",
    number: "01",
    gloss: { id: "/ lega /", en: "/ relief /" },
    text: {
      id: "Semoga 2027 menjadi tahun di mana semua begadang, revisi, dan doa pelan-pelan berubah jadi senyum lega di hari wisudamu.",
      en: "May 2027 be the year every late night, revision, and quiet prayer gently turns into a relieved smile on your graduation day.",
    },
  },
  {
    id: "2027-02",
    number: "02",
    gloss: { id: "/ bertahan /", en: "/ endurance /" },
    text: {
      id: "Kamu sudah bertahan sejauh ini melewati bab yang tidak selalu mudah. Tahun ini, izinkan dirimu merayakan garis finis dengan bangga.",
      en: "You have come this far through chapters that were never easy. This year, let yourself celebrate the finish line with pride.",
    },
  },
  {
    id: "2027-03",
    number: "03",
    gloss: { id: "/ langkah /", en: "/ steps /" },
    text: {
      id: "Setiap halaman skripsi yang sempat membuatmu ragu sedang membawamu menuju satu pagi yang akan kamu ingat seumur hidup.",
      en: "Every thesis page that once made you hesitate is leading you toward a single morning you will remember for a lifetime.",
    },
  },
  {
    id: "2027-04",
    number: "04",
    gloss: { id: "/ jeda /", en: "/ pause /" },
    text: {
      id: "Di awal 2027 ini, tidak perlu terburu-buru. Nikmati sisa perjalanan kampusmu—karena sebentar lagi semuanya akan jadi kenangan hangat.",
      en: "At the start of 2027, there is no need to rush. Savor what remains of your campus days—soon they will all become warm memories.",
    },
  },
  {
    id: "2027-05",
    number: "05",
    gloss: { id: "/ bukti /", en: "/ proof /" },
    text: {
      id: "Toga bukan hanya penanda kelulusan, tapi bukti paling jujur bahwa kamu tidak pernah benar-benar menyerah pada mimpimu.",
      en: "A graduation gown is not just proof of finishing—it is the most honest reminder that you never truly gave up on your dream.",
    },
  },
  {
    id: "2027-06",
    number: "06",
    gloss: { id: "/ pulang /", en: "/ warmth /" },
    text: {
      id: "Semoga tahun baru membawa langkah yang lebih ringan, kabar baik yang datang tepat waktu, dan pelukan hangat dari orang-orang tersayang.",
      en: "May the new year bring lighter steps, good news arriving right on time, and warm embraces from the people who matter most.",
    },
  },
  {
    id: "2027-07",
    number: "07",
    gloss: { id: "/ saat-saat /", en: "/ moments /" },
    text: {
      id: "Ada momen-momen kecil di tahun ini yang kelak ingin kamu lihat kembali: tawa bersama teman seangkatan, dan tatapan bangga keluarga.",
      en: "There are quiet moments this year you will want to revisit someday: laughter with your classmates, and the proud gaze of your family.",
    },
  },
  {
    id: "2027-08",
    number: "08",
    gloss: { id: "/ perayaan /", en: "/ celebration /" },
    text: {
      id: "Selamat menyambut 2027. Semoga namamu segera dipanggil di ruang sidang, disusul hari perayaan yang pantas kamu abadikan.",
      en: "Welcome to 2027. May your name soon be called at your defense, followed by a day of celebration worth preserving forever.",
    },
  },
  {
    id: "2027-09",
    number: "09",
    gloss: { id: "/ ruang /", en: "/ quiet space /" },
    text: {
      id: "Tidak semua perjuangan terlihat oleh orang lain, tapi tahun ini semesta menyiapkan ruang paling indah untuk merayakan kerja kerasmu.",
      en: "Not every struggle is seen by others, yet this year holds the quietest, brightest space to celebrate all your hard work.",
    },
  },
  {
    id: "2027-10",
    number: "10",
    gloss: { id: "/ awal /", en: "/ beginning /" },
    text: {
      id: "Bab kuliah mungkin segera ditutup, tapi ceritamu baru saja dimulai. Semoga 2027 menjadi awal yang hangat, tenang, dan penuh syukur.",
      en: "Your university chapter may soon close, yet your story is only beginning. May 2027 be a warm, calm, and grateful start.",
    },
  },
];

/** Pick a random quote from the starter pool, optionally excluding a previous quote ID. */
export function pickRandomGiftQuote(excludeId?: string | null): GiftQuote {
  const pool =
    excludeId && GIFT_2027_QUOTES.length > 1
      ? GIFT_2027_QUOTES.filter((quote) => quote.id !== excludeId)
      : GIFT_2027_QUOTES;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? GIFT_2027_QUOTES[0];
}

export function findGiftQuoteById(id: string | null | undefined): GiftQuote | null {
  if (!id) return null;
  return GIFT_2027_QUOTES.find((quote) => quote.id === id) ?? null;
}

/** Normalize `?src=` or `?utm_source=` into a clean, safe attribution tag. */
export function sanitizeCampaignSource(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  return cleaned || null;
}

/** Generate a compact 4-digit unique device/browser number (e.g. "4821"). */
export function generateVisitorNumber(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return String(1000 + (buf[0] % 9000));
  }
  return String(1000 + Math.floor(Math.random() * 9000));
}

/** Build the prefilled WhatsApp claim link with promo code, source tag, and device ID. */
export function buildGiftWhatsappHref({
  whatsappNumber,
  locale,
  source,
  visitorId,
  promoCode = GIFT_2027_CONFIG.PROMO_CODE,
}: {
  whatsappNumber?: string | null;
  locale: Locale;
  source?: string | null;
  visitorId?: string | null;
  promoCode?: string;
}): string {
  const digits = (whatsappNumber || GIFT_2027_CONFIG.WHATSAPP_NUMBER).replace(/\D/g, "");
  const refParts = [source ? `Ref: ${source}` : null, visitorId ? `#${visitorId}` : null].filter(
    Boolean,
  );
  const refSuffix = refParts.length > 0 ? ` (${refParts.join(" · ")})` : "";

  const message =
    locale === "en"
      ? `Hi Kayana Admin! I just opened the 2027 gift on ${GIFT_2027_CONFIG.SITE_DOMAIN} and got promo code ${promoCode}. I'd love to ask about & claim the early bird discount for a 2027 Graduation session!${refSuffix}`
      : `Halo Admin Kayana! Aku baru buka kado 2027 di ${GIFT_2027_CONFIG.SITE_DOMAIN} dan dapat kode ${promoCode}. Mau tanya & klaim diskon early bird untuk sesi Wisuda 2027 ya!${refSuffix}`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
