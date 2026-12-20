"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import BookingButton from "@/components/ui/BookingButton";
import { NAV_LINKS } from "@/lib/navigation";
import type { Settings } from "@/sanity/content";

const MOBILE_MENU_ID = "mobile-menu";

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </>
      ) : (
        <>
          <path d="M3 8h18" />
          <path d="M3 16h18" />
        </>
      )}
    </svg>
  );
}

/**
 * Site banner: primary nav overlaying the hero, the mobile menu dialog and the
 * sticky booking CTA. Unpositioned on purpose — a z-index here would create a
 * stacking context and trap the fixed menu (z-30) and sticky CTA (z-50) beneath it.
 */
export default function SiteHeader({
  settings,
  hasGallery,
  hasTestimonials,
  hasAlbums,
}: {
  settings: Settings | null;
  hasGallery: boolean;
  hasTestimonials: boolean;
  hasAlbums: boolean;
}) {
  const shown = { projects: hasGallery, albums: hasAlbums, testimonials: hasTestimonials, contact: true };
  const links = NAV_LINKS.filter((link) => shown[link.key]);
  const t = useTranslations("Nav");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stickyCta, setStickyCta] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Return focus to the toggle, except after a link click (the browser is moving to an anchor)
  const closeMenu = (returnFocus = true) => {
    setMobileMenuOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  };

  // The hero and the footer have their own booking button, so the sticky one only shows between them
  useEffect(() => {
    const covered = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) covered.add(target);
          else covered.delete(target);
        }
        setStickyCta(covered.size === 0);
      },
      { rootMargin: "-15% 0px" },
    );

    for (const id of ["home", "contact-us"]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Mobile menu behaves as a modal: focus the first link, close on Escape, keep Tab inside the panel
  useEffect(() => {
    if (!mobileMenuOpen) return;
    firstLinkRef.current?.focus();

    // The menu is lg:hidden — close it if the viewport grows past lg, or the scroll lock would stick
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      // Focus escaped the panel (click on a blank area, AT focus move): pull it back in
      if (!panelRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="text-paper">
      {/* ── Nav ── */}
      <nav
        aria-label={t("primary")}
        className="anim-fade absolute top-0 right-0 left-0 z-20 flex items-center justify-between border-b border-paper/20 px-6 py-5 md:px-16 lg:px-20"
      >
        <a href="#home" className="type-subheading">
          {settings?.siteName}
        </a>

        {/* Desktop: center nav links */}
        <div className="hidden items-center lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="link-underline type-caption px-3 text-paper/80 transition-colors hover:text-paper xl:px-6"
            >
              {t(link.key)}
            </a>
          ))}
        </div>

        <LocaleSwitcher className="hidden lg:flex" />

        {/* Mobile: menu toggle */}
        <button
          ref={toggleRef}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center border border-paper/30 transition-colors active:bg-paper/10 lg:hidden"
          aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={mobileMenuOpen}
          aria-controls={MOBILE_MENU_ID}
        >
          <MenuIcon open={mobileMenuOpen} />
        </button>
      </nav>

      {/* ── Sticky booking CTA ── */}
      <div
        className={`fixed right-6 bottom-6 z-50 transition-all duration-400 md:right-8 md:bottom-8 ${
          stickyCta ? "opacity-100" : "pointer-events-none invisible translate-y-3 opacity-0"
        }`}
      >
        <BookingButton settings={settings} placement="sticky" />
      </div>

      {/* ── Mobile Menu Overlay — inert while closed so hidden links are never focusable ── */}
      <div
        inert={!mobileMenuOpen}
        className={`fixed inset-0 z-30 transition-opacity duration-400 lg:hidden ${
          mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop — pointer-only dismissal; Escape and the close button cover keyboard users */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-ink-pure/60"
          onClick={() => closeMenu()}
        />
        {/* Panel */}
        <div
          ref={panelRef}
          id={MOBILE_MENU_ID}
          role="dialog"
          aria-modal="true"
          aria-label={t("menu")}
          className={`absolute top-0 right-0 flex h-full w-[280px] flex-col border-l border-paper/20 bg-ink transition-transform duration-400 ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Panel header */}
          <div className="flex items-center justify-between border-b border-paper/20 px-6 py-5">
            <span className="type-meta text-paper/50">{t("menu")}</span>
            <button
              onClick={() => closeMenu()}
              className="flex h-10 w-10 items-center justify-center border border-paper/30 transition-colors active:bg-paper/10"
              aria-label={t("closeMenu")}
            >
              <MenuIcon open={true} />
            </button>
          </div>

          {/* Nav links */}
          <div className="flex flex-col px-6 py-8">
            {links.map((link, i) => (
              <a
                key={link.href}
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={() => closeMenu(false)}
                className="type-heading border-b border-paper/20 py-4 text-paper/80 transition-colors hover:text-paper"
              >
                {t(link.key)}
              </a>
            ))}
          </div>

          <LocaleSwitcher className="mt-auto px-6 pb-8" />
        </div>
      </div>
    </header>
  );
}
