import { GIFT_2027_CONFIG } from "@/data/gift2027";
import type { Locale } from "@/i18n/routing";

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

const INK = "#0a0a0a";
const PAPER = "#ffffff";

export interface StoryCardInput {
  quote: string;
  visitorId: string;
  gloss: string;
  anchorTitle: string;
  locale: Locale;
  siteName: string;
  signatureText: string;
  photoUrl?: string;
}

export interface RenderedStoryCard {
  dataUrl: string;
  blob: Blob;
  filename: string;
}

/** Detect common mobile in-app browsers (Instagram, TikTok, Facebook, Line, X) where blob download is blocked. */
export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /Instagram|FBAN|FBAV|FB_IAB|ByteLocale|BytedanceWebview|Musical_ly|TikTok|Line\/|Twitter|Snapchat/i.test(
    ua,
  );
}

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

function resolveFontFamily(cssVar: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.body).getPropertyValue(cssVar).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  offsetX = 0,
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx + offsetX, dy, dw, dh);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Render an editorial 9:16 (1080×1920) photographic PNG for Instagram Stories.
 * Full-bleed warm slow-shutter Kayana photo with quiet photo-zine typography
 * set directly over the photograph.
 */
export async function renderGiftStoryCard(input: StoryCardInput): Promise<RenderedStoryCard> {
  const displayFont = resolveFontFamily("--font-fraunces", '"Cormorant Garamond", Georgia, serif');
  const sansFont = resolveFontFamily("--font-inter", '"Helvetica Neue", Arial, sans-serif');
  const monoFont = resolveFontFamily("--font-jetbrains-mono", "ui-monospace, monospace");

  const photoUrl = input.photoUrl || GIFT_2027_CONFIG.BACKDROP_PHOTO.storyUrl;

  const [photo] = await Promise.all([
    loadCorsImage(photoUrl),
    typeof document !== "undefined" && "fonts" in document
      ? Promise.allSettled([
          document.fonts.ready,
          document.fonts.load(`200 100px ${displayFont}`),
          document.fonts.load(`300 34px ${sansFont}`),
          document.fonts.load(`300 28px ${sansFont}`),
          document.fonts.load(`400 22px ${monoFont}`),
        ])
      : Promise.resolve(),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  // 1. Full-bleed warm slow-shutter photograph
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  if (photo) {
    drawCoverImage(ctx, photo, 0, 0, STORY_WIDTH, STORY_HEIGHT, 0);

    // Subtle slow-shutter horizontal light-echo
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.globalCompositeOperation = "screen";
    drawCoverImage(ctx, photo, 0, 0, STORY_WIDTH, STORY_HEIGHT, -26);
    ctx.restore();
  } else {
    const warmGlow = ctx.createRadialGradient(780, 640, 80, 640, 740, 920);
    warmGlow.addColorStop(0, "rgba(180, 108, 52, 0.45)");
    warmGlow.addColorStop(0.55, "rgba(74, 46, 26, 0.25)");
    warmGlow.addColorStop(1, "rgba(10, 10, 10, 0)");
    ctx.fillStyle = warmGlow;
    ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  }

  // Calm darkroom readability veil
  const veil = ctx.createLinearGradient(0, 0, 0, STORY_HEIGHT);
  veil.addColorStop(0, "rgba(10, 10, 10, 0.34)");
  veil.addColorStop(0.48, "rgba(10, 10, 10, 0.24)");
  veil.addColorStop(0.72, "rgba(10, 10, 10, 0.56)");
  veil.addColorStop(1, "rgba(10, 10, 10, 0.78)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  const marginX = 84;

  // 2. Quiet top editorial margin
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.font = `300 28px ${sansFont}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(input.siteName, marginX, 118);

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = `400 23px ${monoFont}`;
  ctx.textAlign = "right";
  ctx.fillText(GIFT_2027_CONFIG.DATE_STAMP, STORY_WIDTH - marginX, 118);

  // Subtle unique device/visitor number under date stamp
  if (input.visitorId) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
    ctx.font = `400 20px ${monoFont}`;
    ctx.textAlign = "right";
    ctx.fillText(`#${input.visitorId}`, STORY_WIDTH - marginX, 158);
  }

  // 3. Lower asymmetric photo-zine typography block (smaller, delicate reading size)
  const quoteMaxWidth = 740;
  const quoteFontSize = 34;
  const quoteLineHeight = 54;

  ctx.font = `300 ${quoteFontSize}px ${sansFont}`;
  const lines = wrapLines(ctx, input.quote, quoteMaxWidth);
  const quoteBlockHeight = lines.length * quoteLineHeight;

  const footerRuleY = 1716;
  const quoteBottomY = footerRuleY - 68;
  const quoteStartY = quoteBottomY - quoteBlockHeight + quoteLineHeight / 2;

  // Editorial display anchor ("catatan." / "moments.") + gloss ("/ jeda /")
  const glossY = quoteStartY - quoteLineHeight * 0.5 - 48;
  const anchorY = glossY - 68;

  ctx.fillStyle = PAPER;
  ctx.font = `200 96px ${displayFont}`;
  ctx.textAlign = "left";
  ctx.fillText(input.anchorTitle, marginX, anchorY);

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = `400 24px ${monoFont}`;
  ctx.fillText(input.gloss, marginX + 4, glossY);

  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  ctx.font = `300 23px ${sansFont}`;
  ctx.textAlign = "right";
  ctx.fillText(
    input.locale === "en" ? "EARLY 2027" : "AWAL 2027",
    STORY_WIDTH - marginX,
    anchorY + 10,
  );

  // Main quote copy — smaller, calm, refined editorial sans directly on photo
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.font = `300 ${quoteFontSize}px ${sansFont}`;
  ctx.textAlign = "left";
  lines.forEach((line, idx) => {
    ctx.fillText(line, marginX, quoteStartY + idx * quoteLineHeight);
  });

  // 4. Hairline rule + quiet footer attribution
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, footerRuleY);
  ctx.lineTo(STORY_WIDTH - marginX, footerRuleY);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = `300 25px ${sansFont}`;
  ctx.textAlign = "left";
  ctx.fillText(input.signatureText, marginX, footerRuleY + 56);

  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  ctx.font = `400 22px ${monoFont}`;
  ctx.textAlign = "right";
  ctx.fillText(GIFT_2027_CONFIG.CAMPAIGN_URL_LABEL, STORY_WIDTH - marginX, footerRuleY + 56);

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Failed to encode story PNG"));
    }, "image/png");
  });

  return {
    dataUrl,
    blob,
    filename: `kayana-gift-2027-${input.visitorId || "story"}.png`,
  };
}
