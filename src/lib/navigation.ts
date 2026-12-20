import type { Messages } from "next-intl";

/**
 * Single source of truth for the site menu; the wordmark links home, so it isn't listed.
 * `key` is the label's message in the Nav namespace. The anchors are the sections' ids and
 * stay the same in every locale, so shared links keep working.
 */
export const NAV_LINKS = [
  { key: "projects", href: "#projects" },
  { key: "albums", href: "#albums" },
  { key: "testimonials", href: "#testimonials" },
  { key: "contact", href: "#contact-us" },
] as const satisfies readonly { key: keyof Messages["Nav"]; href: string }[];
