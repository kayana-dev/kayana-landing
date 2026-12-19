/**
 * Developer-owned interface microcopy (labels, screen-reader text).
 * Content copy lives in Sanity; these strings move to messages/{id,en}.json with i18n (#10).
 */
export const UI = {
  skipToContent: "Skip to content",
  menu: "Menu",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  primaryNav: "Primary",
  footerNav: "Footer",
  testimonialsScroller: "Testimonial quotes",
  privacyNote: "Anonymous, cookieless visit statistics (Vercel). No personal data is stored.",
  privacyQuestions: "Questions:",
  // Prefilled in the WhatsApp chat; the visitor completes it before sending
  whatsappMessage:
    "Hi Kayana Moment, I'd like to book a graduation session.\n\nName: \nCampus: \nGraduation date: ",
} as const;
