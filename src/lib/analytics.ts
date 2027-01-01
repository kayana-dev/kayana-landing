import { track as vercelTrack } from "@vercel/analytics";

/**
 * Every custom event the site sends, with its props.
 * Custom events need a Vercel Pro plan to show in the dashboard (see README › Analytics).
 */
export type AnalyticsEvents = {
  book_session_click: { placement: "hero" | "sticky" | "footer" };
  contact_click: { channel: "whatsapp" | "instagram" };
  explore_more_click: Record<string, never>;
  album_order_click: Record<string, never>;
  locale_switch: { locale: string };
  gift_page_view: { source: string; visitorId: string };
  gift_opened: { source: string; quoteId: string; visitorId: string; isReroll: boolean };
  gift_save_story: {
    source: string;
    quoteId: string;
    visitorId: string;
    method: "share" | "download" | "preview";
  };
  gift_claim_wa: { source: string; quoteId: string; visitorId: string; promoCode: string };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

export function track<E extends AnalyticsEvent>(name: E, props: AnalyticsEvents[E]) {
  vercelTrack(name, props);
}

/**
 * Declares an event in markup. The delegated listener in `components/Analytics.tsx`
 * sends it on click, so this works in server components too.
 */
export function analyticsAttrs<E extends AnalyticsEvent>(name: E, props: AnalyticsEvents[E]) {
  return {
    "data-analytics-event": name,
    "data-analytics-props": JSON.stringify(props),
  };
}

export type AnalyticsAttrs = ReturnType<typeof analyticsAttrs>;
