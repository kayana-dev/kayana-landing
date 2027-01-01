"use client";

export type GiftBoxVisualState = "idle" | "opening" | "open";

interface GiftBoxIconProps {
  state?: GiftBoxVisualState;
  className?: string;
}

/**
 * Quiet, understated monoline gift-ribbon mark (24–32px editorial glyph).
 * Keeps the visual weight on the slow-shutter photograph and typography rather
 * than competing with an oversized synthetic illustration.
 */
export default function GiftBoxIcon({ state = "idle", className = "" }: GiftBoxIconProps) {
  const isOpen = state === "open";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Box body */}
      <rect x="4" y="10.5" width="16" height="9.5" />
      <line x1="12" y1="10.5" x2="12" y2="20" />

      {/* Lid + delicate ribbon bow */}
      <g transform={isOpen ? "translate(2.5 -2.5) rotate(14 19 10.5)" : undefined}>
        <rect x="3" y="7.5" width="18" height="3" />
        <line x1="12" y1="7.5" x2="12" y2="10.5" />
        <path d="M12 7.5C10.8 4.6 7.5 4.1 7.2 5.7C7 6.9 9.7 7.5 12 7.5Z" />
        <path d="M12 7.5C13.2 4.6 16.5 4.1 16.8 5.7C17 6.9 14.3 7.5 12 7.5Z" />
      </g>
    </svg>
  );
}
