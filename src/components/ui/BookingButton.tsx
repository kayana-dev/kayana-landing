"use client";

import { useTranslations } from "next-intl";
import Button, { WhatsAppIcon, type ButtonTone } from "@/components/ui/Button";
import { analyticsAttrs, type AnalyticsEvents } from "@/lib/analytics";
import { whatsappHref, type Settings } from "@/sanity/content";

/** The site's one booking action: opens WhatsApp with the message already written. */
export default function BookingButton({
  settings,
  placement,
  tone,
  className,
}: {
  settings: Settings | null;
  placement: AnalyticsEvents["book_session_click"]["placement"];
  tone?: ButtonTone;
  className?: string;
}) {
  const t = useTranslations("Booking");
  const href = whatsappHref(settings, t("whatsappMessage"));
  if (!href) return null;

  return (
    <Button
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      variant="solid"
      tone={tone}
      icon={<WhatsAppIcon />}
      className={className}
      analytics={analyticsAttrs("book_session_click", { placement })}
    >
      {settings?.bookingLabel}
    </Button>
  );
}
