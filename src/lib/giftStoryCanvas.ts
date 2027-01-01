import { GIFT_2027_CONFIG } from "@/data/gift2027";
import type { Locale } from "@/i18n/routing";

// 2K QHD 9:16 (3.69 MP — well under iOS Safari's 16.7 MP canvas limit) so
// Instagram/TikTok re-compression keeps typography & 1px glass rims razor-sharp.
const STORY_WIDTH = 1440;
const STORY_HEIGHT = 2560;

const INK = "#0a0a0a";
const PAPER = "#ffffff";

export interface StoryCardInput {
  quote: string;
  visitorId: string;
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

function loadCorsImage(url: string, timeoutMs = 8000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    let settled = false;
    const finish = (value: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(value);
    };

    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource & { naturalWidth?: number; naturalHeight?: number; width: number; height: number },
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  offsetX = 0,
) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const imgRatio = srcW / srcH;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (imgRatio > boxRatio) {
    sw = srcH * boxRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / boxRatio;
    sy = (srcH - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx + offsetX, dy, dw, dh);
}

/**
 * Cross-browser multi-pass optical blur using mipmap downscale/upscale.
 * Avoids `ctx.filter = "blur(...)"` which silently fails or drops frames in
 * several iOS Safari / Instagram / TikTok WKWebView versions.
 */
function createBlurredCanvas(
  source: HTMLCanvasElement,
  passes: readonly number[],
): HTMLCanvasElement {
  let current = source;
  const temps: HTMLCanvasElement[] = [];

  for (const scale of passes) {
    const next = document.createElement("canvas");
    next.width = Math.max(1, Math.round(source.width * scale));
    next.height = Math.max(1, Math.round(source.height * scale));
    const nctx = next.getContext("2d");
    if (!nctx) break;
    nctx.imageSmoothingEnabled = true;
    nctx.imageSmoothingQuality = "high";
    nctx.drawImage(current, 0, 0, next.width, next.height);
    if (current !== source) temps.push(current);
    current = next;
  }

  const out = document.createElement("canvas");
  out.width = source.width;
  out.height = source.height;
  const octx = out.getContext("2d");
  if (octx) {
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(current, 0, 0, out.width, out.height);
  }

  if (current !== source) temps.push(current);
  for (const temp of temps) {
    temp.width = 0;
    temp.height = 0;
  }

  return out;
}

/** Trace an asymmetric chat-bubble rounded rectangle (sharp bottom-left corner). */
function traceAsymmetricBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: { tl: number; tr: number; br: number; bl: number },
) {
  const { tl, tr, br, bl } = radii;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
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

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
) {
  if (letterSpacing <= 0) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + letterSpacing;
  }
}

/**
 * Render a crisp 2K 9:16 (1440×2560) photographic PNG for Instagram & TikTok Stories.
 * Matches the Clear Frost glassmorphism chat bubble (asymmetric corner, zero outer shadow
 * bleed) over the softly blurred warm slow-shutter Kayana photograph.
 */
export async function renderGiftStoryCard(input: StoryCardInput): Promise<RenderedStoryCard> {
  const sansFont = resolveFontFamily("--font-inter", '"Helvetica Neue", Arial, sans-serif');
  const monoFont = resolveFontFamily("--font-jetbrains-mono", "ui-monospace, monospace");

  const photoUrl = input.photoUrl || GIFT_2027_CONFIG.BACKDROP_PHOTO.storyUrl;

  const [photo] = await Promise.all([
    loadCorsImage(photoUrl),
    typeof document !== "undefined" && "fonts" in document
      ? Promise.allSettled([
          document.fonts.ready,
          document.fonts.load(`400 48px ${sansFont}`),
          document.fonts.load(`300 36px ${sansFont}`),
          document.fonts.load(`400 28px ${monoFont}`),
        ])
      : Promise.resolve(),
  ]);

  // Base full-bleed photograph canvas (used to derive both subtle bg blur & lush glass frost)
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = STORY_WIDTH;
  baseCanvas.height = STORY_HEIGHT;
  const bctx = baseCanvas.getContext("2d");
  if (!bctx) {
    throw new Error("Canvas 2D context unavailable");
  }
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = "high";
  bctx.fillStyle = INK;
  bctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  if (photo) {
    drawCoverImage(bctx, photo, 0, 0, STORY_WIDTH, STORY_HEIGHT, 0);

    // Subtle slow-shutter horizontal light-echo
    bctx.save();
    bctx.globalAlpha = 0.14;
    bctx.globalCompositeOperation = "screen";
    drawCoverImage(bctx, photo, 0, 0, STORY_WIDTH, STORY_HEIGHT, 24);
    bctx.restore();
  } else {
    const warmGlow = bctx.createRadialGradient(960, 860, 120, 780, 980, 1280);
    warmGlow.addColorStop(0, "rgba(180, 108, 52, 0.5)");
    warmGlow.addColorStop(0.55, "rgba(74, 46, 26, 0.28)");
    warmGlow.addColorStop(1, "rgba(10, 10, 10, 0)");
    bctx.fillStyle = warmGlow;
    bctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
  }

  // Cross-browser optical blurs (dreamy blurred backdrop + silky frosted glass interior)
  const softBgCanvas = createBlurredCanvas(baseCanvas, [0.18, 0.11, 0.24]);
  const frostedCanvas = createBlurredCanvas(baseCanvas, [0.14, 0.045, 0.12, 0.28]);

  const canvas = document.createElement("canvas");
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    baseCanvas.width = 0;
    softBgCanvas.width = 0;
    frostedCanvas.width = 0;
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 1. Subtle-blur warm slow-shutter backdrop + flat monochrome readability veil
  ctx.drawImage(softBgCanvas, 0, 0, STORY_WIDTH, STORY_HEIGHT);
  ctx.fillStyle = "rgba(10, 9, 8, 0.34)";
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  const marginX = 112;

  // 2. Quiet top editorial margin
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.font = `300 38px ${sansFont}`;
  ctx.textAlign = "left";
  ctx.fillText(input.siteName, marginX, 160);

  ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
  ctx.font = `400 30px ${monoFont}`;
  ctx.textAlign = "right";
  ctx.fillText(GIFT_2027_CONFIG.DATE_STAMP, STORY_WIDTH - marginX, 160);

  if (input.visitorId) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
    ctx.font = `400 28px ${monoFont}`;
    ctx.textAlign = "left";
    ctx.fillText(`#${input.visitorId}`, marginX, 232);
  }

  // 3. Center Clear Frost glassmorphism chat bubble (asymmetric corner, zero outer shadow bleed)
  const bubbleW = STORY_WIDTH - marginX * 2;
  const padX = 84;
  const padTop = 76;
  const padBottom = 68;
  const quoteMaxWidth = bubbleW - padX * 2;
  const quoteFontSize = 48;
  const quoteLineHeight = 78;

  ctx.font = `400 ${quoteFontSize}px ${sansFont}`;
  const lines = wrapLines(ctx, input.quote, quoteMaxWidth);
  const quoteBlockHeight = lines.length * quoteLineHeight;

  const senderToQuoteGap = 62;
  const quoteToRuleGap = 68;
  const ruleToSigGap = 48;
  const bubbleH =
    padTop + 28 + senderToQuoteGap + quoteBlockHeight + quoteToRuleGap + ruleToSigGap + padBottom;
  const bubbleX = marginX;
  const bubbleY = Math.round((STORY_HEIGHT - bubbleH) / 2) - 24;
  const radii = { tl: 60, tr: 60, br: 60, bl: 12 };

  // Clipped frosted refraction + translucent Clear Frost tint + diagonal sheen
  ctx.save();
  traceAsymmetricBubble(ctx, bubbleX, bubbleY, bubbleW, bubbleH, radii);
  ctx.clip();

  // Frosted photo refracted inside the glass pane
  ctx.drawImage(frostedCanvas, 0, 0, STORY_WIDTH, STORY_HEIGHT);

  // Subtle dark-base veil inside glass for reliable contrast
  ctx.fillStyle = "rgba(10, 9, 8, 0.28)";
  ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);

  // Clear Frost translucent glass gradient
  const glassFill = ctx.createLinearGradient(
    bubbleX,
    bubbleY,
    bubbleX + bubbleW,
    bubbleY + bubbleH,
  );
  glassFill.addColorStop(0, "rgba(255, 255, 255, 0.17)");
  glassFill.addColorStop(0.52, "rgba(255, 255, 255, 0.06)");
  glassFill.addColorStop(1, "rgba(255, 255, 255, 0.12)");
  ctx.fillStyle = glassFill;
  ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);

  // Diagonal luminous glass sheen
  const sheen = ctx.createLinearGradient(bubbleX, bubbleY, bubbleX + bubbleW, bubbleY + bubbleH);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  sheen.addColorStop(0.36, "rgba(255, 255, 255, 0.03)");
  sheen.addColorStop(0.66, "rgba(255, 255, 255, 0)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.08)");
  ctx.fillStyle = sheen;
  ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);

  // Crisp inner top edge catchlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.30)";
  ctx.fillRect(bubbleX + radii.tl, bubbleY + 1, bubbleW - radii.tl - radii.tr, 2);
  ctx.restore();

  // Clean 2px (1px @ retina) specular rim strictly along the bubble contour — zero bleed
  ctx.save();
  traceAsymmetricBubble(ctx, bubbleX + 1, bubbleY + 1, bubbleW - 2, bubbleH - 2, radii);
  const rimGrad = ctx.createLinearGradient(
    bubbleX,
    bubbleY,
    bubbleX + bubbleW,
    bubbleY + bubbleH,
  );
  rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.56)");
  rimGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.18)");
  rimGrad.addColorStop(1, "rgba(255, 255, 255, 0.38)");
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 4. Typography inside the glass bubble (clean, meaningful, zero clutter)
  const textX = bubbleX + padX;
  const senderY = bubbleY + padTop + 14;

  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = `400 26px ${monoFont}`;
  drawTrackedText(ctx, input.siteName.toUpperCase(), textX, senderY, 3);

  const quoteStartY = senderY + 14 + senderToQuoteGap + quoteLineHeight / 2;
  ctx.fillStyle = PAPER;
  ctx.font = `400 ${quoteFontSize}px ${sansFont}`;
  lines.forEach((line, idx) => {
    ctx.fillText(line, textX, quoteStartY + idx * quoteLineHeight);
  });

  const dividerY = quoteStartY + (lines.length - 1) * quoteLineHeight + quoteLineHeight / 2 + quoteToRuleGap;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(textX, dividerY);
  ctx.lineTo(bubbleX + bubbleW - padX, dividerY);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = `400 26px ${monoFont}`;
  ctx.fillText(input.signatureText, textX, dividerY + ruleToSigGap);

  // 5. Quiet bottom campaign footer
  const footerY = STORY_HEIGHT - 148;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, footerY - 56);
  ctx.lineTo(STORY_WIDTH - marginX, footerY - 56);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  ctx.font = `400 28px ${monoFont}`;
  ctx.textAlign = "left";
  ctx.fillText(
    `${input.locale === "en" ? "CODE" : "KODE"} · ${GIFT_2027_CONFIG.PROMO_CODE}`,
    marginX,
    footerY,
  );

  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  ctx.font = `400 28px ${monoFont}`;
  ctx.textAlign = "right";
  ctx.fillText(GIFT_2027_CONFIG.CAMPAIGN_URL_LABEL, STORY_WIDTH - marginX, footerY);

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Failed to encode story PNG"));
    }, "image/png");
  });

  // Free offscreen & main canvas buffers promptly (critical for iOS Safari WebKit memory)
  baseCanvas.width = 0;
  baseCanvas.height = 0;
  softBgCanvas.width = 0;
  softBgCanvas.height = 0;
  frostedCanvas.width = 0;
  frostedCanvas.height = 0;
  canvas.width = 0;
  canvas.height = 0;

  return {
    dataUrl,
    blob,
    filename: `kayana-gift-2027-${input.visitorId || "story"}.png`,
  };
}
