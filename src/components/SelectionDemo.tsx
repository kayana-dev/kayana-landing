"use client";

import { stegaClean } from "next-sanity";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import SanityImage from "@/components/ui/SanityImage";
import type { SelectionContent } from "@/sanity/content";

type Photo = NonNullable<SelectionContent["photos"]>[number];
type Target = number | "send" | null;
type DemoState = { selected: number[]; pressing: Target; sent: boolean };

/** The photos the scripted client taps, in order (indexes into the six). */
const PICKS = [1, 3, 4];
const IDLE: DemoState = { selected: [], pressing: null, sent: false };

/** The scripted run: each state and how long it stays on screen (ms). Loops. */
const SCRIPT: { state: DemoState; hold: number }[] = [
  { state: IDLE, hold: 1400 },
  ...PICKS.flatMap((pick, n) => {
    const before = PICKS.slice(0, n);
    return [
      { state: { selected: before, pressing: pick, sent: false }, hold: 280 },
      { state: { selected: [...before, pick], pressing: null, sent: false }, hold: n === PICKS.length - 1 ? 1100 : 750 },
    ];
  }),
  { state: { selected: PICKS, pressing: "send", sent: false }, hold: 400 },
  { state: { selected: PICKS, pressing: null, sent: true }, hold: 5200 },
];
const FINAL = SCRIPT[SCRIPT.length - 1].state;

const reducedMotion = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * A working miniature of online photo selection: the client taps photos in their gallery,
 * sends the selection, and the admin receives the file names. It plays itself while on
 * screen; tapping a photo hands control to the visitor. Under reduced motion it shows the
 * finished state and never plays.
 */
export default function SelectionDemo({ photos }: { photos: Photo[] }) {
  const t = useTranslations("Selection");
  const rootRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  /** Set once the visitor takes over; null while the script runs. */
  const [manual, setManual] = useState<DemoState | null>(null);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => false,
  );

  // Only play while the demo is on screen, so it starts from the top when reached
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playing = manual === null && !paused && inView && !reduced;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % SCRIPT.length), SCRIPT[step].hold);
    return () => clearTimeout(timer);
  }, [playing, step]);

  const state = manual ?? (reduced ? FINAL : SCRIPT[step].state);
  const names = photos.map((photo, i) => stegaClean(photo.filename) || `IMG_${String(i + 1).padStart(4, "0")}.jpg`);
  const count = state.selected.length;

  const toggle = (i: number) => {
    const base = state.sent ? IDLE : { ...state, pressing: null };
    const selected = base.selected.includes(i)
      ? base.selected.filter((s) => s !== i)
      : [...base.selected, i];
    setManual({ selected, pressing: null, sent: false });
  };
  const send = () => {
    if (count > 0 && !state.sent) setManual({ selected: state.selected, pressing: null, sent: true });
  };
  const replay = () => {
    setManual(null);
    setStep(0);
    setPaused(false);
  };

  return (
    <div>
      <div
        ref={rootRef}
        role="group"
        aria-label={t("demoLabel")}
        className="grid gap-3 md:grid-cols-[3fr_auto_2fr] md:gap-6"
      >
        {/* The client's gallery */}
        <div className="flex flex-col border border-ink">
          <div className="type-meta flex items-center justify-between gap-4 border-b border-ink px-4 py-3">
            <span>{t("gallery", { count: photos.length })}</span>
            <span className={count ? "text-ink" : "text-graphite"}>{t("selected", { count })}</span>
          </div>

          <ul className="grid grid-cols-3 gap-1 p-1">
            {photos.map((photo, i) => {
              const selected = state.selected.includes(i);
              return (
                <li key={photo._key}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={t("select", { name: names[i] })}
                    onClick={() => toggle(i)}
                    className="relative block aspect-[4/5] w-full overflow-hidden"
                  >
                    <SanityImage
                      image={photo}
                      alt=""
                      fill
                      aspect={5 / 4}
                      sizes="(max-width: 768px) 33vw, 14rem"
                      className="object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 bg-ink-pure/35 transition-opacity duration-200 motion-reduce:transition-none ${
                        selected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 border-2 border-paper transition-opacity duration-200 motion-reduce:transition-none ${
                        state.pressing === i ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute top-2 right-2 flex size-5 items-center justify-center border border-paper transition-colors duration-200 motion-reduce:transition-none ${
                        selected ? "bg-paper text-ink" : "bg-ink-pure/20 text-transparent"
                      }`}
                    >
                      <CheckIcon />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={send}
            disabled={count === 0 || state.sent}
            className={`type-caption mt-auto flex items-center justify-between border-t border-ink px-4 py-3 transition-colors duration-200 ${
              state.sent || state.pressing === "send"
                ? "bg-ink text-paper"
                : count
                  ? "text-ink hover:bg-ink hover:text-paper"
                  : "text-smoke"
            }`}
          >
            <span>{state.sent ? t("sent") : t("send")}</span>
            <span aria-hidden="true">{state.sent ? <CheckIcon /> : "→"}</span>
          </button>
        </div>

        <div aria-hidden="true" className="type-meta flex items-center justify-center text-graphite">
          <span className="md:hidden">↓</span>
          <span className="hidden md:inline">→</span>
        </div>

        {/* What the admin receives */}
        {/* Announced only once the visitor drives it, not on every scripted loop */}
        <div className="flex flex-col border border-ink" aria-live={manual ? "polite" : "off"}>
          <div className="type-meta flex items-center justify-between gap-4 border-b border-ink px-4 py-3">
            <span>{t("admin")}</span>
            <span className="text-graphite">{state.sent ? t("justNow") : ""}</span>
          </div>

          <div className="grid min-h-72 flex-1 p-4 md:p-6">
            <p
              aria-hidden={state.sent}
              className={`type-caption col-start-1 row-start-1 self-center text-center text-graphite transition-opacity duration-400 motion-reduce:transition-none ${
                state.sent ? "opacity-0" : "opacity-100"
              }`}
            >
              {t("waiting")}
            </p>

            <div className="col-start-1 row-start-1">
              {state.sent && (
                <>
                  <p className="type-caption text-graphite">{t("newSelection")}</p>
                  <p className="mt-2 flex items-baseline gap-3">
                    <span className="type-title">{count}</span>
                    <span className="type-caption">{t("photos", { count })}</span>
                  </p>
                  <ul className="mt-6 border-t border-ink">
                    {state.selected.map((i, n) => (
                      <li
                        key={i}
                        className="anim-fade type-meta flex justify-between border-b border-ink/15 py-3"
                        style={{ "--i": n + 1 } as React.CSSProperties}
                      >
                        <span>{names[i]}</span>
                        <span className="text-graphite">{String(n + 1).padStart(2, "0")}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="type-caption mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-graphite">
        <p>{t("tryIt")}</p>
        {manual !== null ? (
          <button type="button" onClick={replay} className="link-underline text-ink">
            {t("replay")}
          </button>
        ) : (
          !reduced && (
            <button type="button" onClick={() => setPaused((p) => !p)} className="link-underline text-ink">
              {paused ? t("play") : t("pause")}
            </button>
          )
        )}
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" className="size-3" aria-hidden="true">
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}
