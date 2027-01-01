"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef } from "react";
import Button from "@/components/ui/Button";
import type { RenderedStoryCard } from "@/lib/giftStoryCanvas";

interface StoryPreviewModalProps {
  card: RenderedStoryCard | null;
  onClose: () => void;
  onDownload: () => void;
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path d="M18 6L6 18" />
      <path d="M6 6l12 12" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11" />
      <path d="M7.5 10.5L12 15l4.5-4.5" />
      <path d="M5 19h14" />
    </svg>
  );
}

/**
 * Fallback modal for Instagram / TikTok in-app browsers (especially iOS) where
 * programmatic blob downloads are blocked. Uses a data: PNG URL so long-pressing
 * the image natively offers "Save to Photos / Save Image".
 */
export default function StoryPreviewModal({
  card,
  onClose,
  onDownload,
}: StoryPreviewModalProps) {
  const t = useTranslations("Gift2027");
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!card) return;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [card, onClose]);

  if (!card) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop — pointer dismissal; Escape and Close button handle keyboard */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-ink-pure/85"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-sm flex-col border border-paper/25 bg-ink text-paper">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-paper/15 px-5 py-3.5">
          <h2 id={titleId} className="type-meta text-paper/80">
            {t("previewTitle")}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t("previewClose")}
            className="flex h-9 w-9 items-center justify-center border border-paper/25 text-paper/80 transition-colors hover:border-paper hover:text-paper"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Rendered 9:16 PNG preview */}
        <div className="flex flex-1 flex-col items-center overflow-y-auto px-5 py-5">
          <div className="w-full max-w-[260px] border border-paper/20 bg-ink-pure">
            {/* Native <img> with data: URL is required so iOS IG/TikTok in-app browsers support long-press Save Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.dataUrl}
              alt={t("previewAlt")}
              decoding="async"
              className="block h-auto w-full select-auto"
            />
          </div>

          <p className="type-caption mt-4 text-center text-paper/80">
            {t("previewInstruction")}
          </p>

          <div className="mt-4 flex w-full flex-col gap-2">
            <Button
              variant="outline"
              tone="ink"
              icon={<DownloadIcon />}
              onClick={onDownload}
              className="w-full justify-center"
            >
              {t("previewDownload")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
