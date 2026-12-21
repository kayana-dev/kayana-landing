"use client";

import { useLocale, useTranslations } from "next-intl";
import { analyticsAttrs } from "@/lib/analytics";
import { LOCALES } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** `ID / EN` text toggle for ink or photo surfaces. Keeps the scroll position when switching. */
export default function LocaleSwitcher({ className = "" }: { className?: string }) {
  const active = useLocale();
  const t = useTranslations("Nav");

  return (
    <nav aria-label={t("language")} className={`type-meta flex items-center gap-2 ${className}`}>
      {routing.locales.map((locale, i) => (
        <span key={locale} className="flex items-center gap-2">
          {i > 0 && (
            <span aria-hidden="true" className="text-paper/50">
              /
            </span>
          )}
          <Link
            href="/"
            locale={locale}
            prefetch={false}
            scroll={false}
            lang={locale}
            hrefLang={locale}
            aria-label={LOCALES[locale].name}
            aria-current={locale === active ? "true" : undefined}
            className={`link-underline py-2 transition-colors hover:text-paper ${
              locale === active ? "text-paper" : "text-paper/60"
            }`}
            {...(locale !== active && analyticsAttrs("locale_switch", { locale }))}
          >
            {LOCALES[locale].label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
