import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import SectionLabel from "@/components/ui/SectionLabel";
import { localePath } from "@/i18n/locales";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("metaTitle") };
}

// Copy comes from messages on purpose: a 404 shouldn't depend on the CMS being reachable
export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <Section className="flex min-h-svh items-center">
      <SectionLabel>{t("label")}</SectionLabel>
      <h1 className="type-display mt-6">{t.rich("title", { em: (chunks) => <em>{chunks}</em> })}</h1>
      <p className="type-caption mt-6 max-w-sm text-graphite">{t("body")}</p>
      <Button href={localePath(useLocale())} className="mt-10">
        {t("back")}
      </Button>
    </Section>
  );
}
