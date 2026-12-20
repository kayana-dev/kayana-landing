"use client";

import { stegaClean } from "next-sanity";
import { useTranslations } from "next-intl";
import { useReveal } from "@/hooks/useScrollAnimation";
import { analyticsAttrs } from "@/lib/analytics";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import BookingButton from "@/components/ui/BookingButton";
import Divider from "@/components/ui/Divider";
import Headline from "@/components/ui/Headline";
import Section from "@/components/ui/Section";
import { whatsappHref, type ContactHeader, type Settings } from "@/sanity/content";

export default function Footer({
  header,
  settings,
}: {
  header: ContactHeader | null;
  settings: Settings | null;
}) {
  const { ref } = useReveal({ threshold: 0.1 });

  const t = useTranslations("Footer");
  const tBooking = useTranslations("Booking");

  const instagram = stegaClean(settings?.instagram);
  const contacts = [
    {
      channel: "whatsapp" as const,
      label: settings?.whatsappLabel,
      href: whatsappHref(settings, tBooking("whatsappMessage")),
    },
    {
      channel: "instagram" as const,
      label: settings?.instagram && `@${settings.instagram}`,
      href: instagram && `https://instagram.com/${instagram}`,
    },
  ].filter((contact) => contact.label && contact.href);

  // Wordmark: last word of the site name becomes the italic accent
  const nameWords = (settings?.siteName ?? "").split(" ");
  const accent = nameWords.length > 1 ? nameWords.pop() : undefined;

  return (
    <Section as="footer" id="contact-us" tone="ink" ref={ref} className="pb-10">
      <div className="reveal flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
        <h2 className="type-title md:w-1/2">
          <Headline value={header?.title} />
        </h2>
        <BookingButton settings={settings} placement="footer" tone="ink" />
      </div>

      {/* Oversized wordmark, sized to span the container */}
      <p
        aria-hidden="true"
        className="reveal type-display mt-section text-[13vw] whitespace-nowrap md:text-[15.2vw] lg:text-[min(16vw,13.3rem)]"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {nameWords.join(" ")} {accent && <em>{accent}</em>}
      </p>

      <Divider tone="ink" className="mt-10 mb-6" />

      <div className="type-caption flex flex-col gap-4 text-paper/70 md:flex-row md:items-center md:justify-between">
        <address className="flex flex-col gap-x-8 gap-y-2 not-italic md:flex-row">
          <span>{settings?.location}</span>
          {contacts.map((contact) => (
            <a
              key={contact.channel}
              href={contact.href ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              {...analyticsAttrs("contact_click", { channel: contact.channel })}
              className="link-underline self-start transition-colors hover:text-paper"
            >
              {contact.label}
            </a>
          ))}
        </address>

        <div className="flex items-center justify-between gap-8">
          <p>
            {t("rights", {
              year: String(new Date().getFullYear()),
              siteName: settings?.siteName ?? "",
            })}
          </p>
          <LocaleSwitcher />
        </div>
      </div>
    </Section>
  );
}
