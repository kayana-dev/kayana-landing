import type { Messages } from "next-intl";

/**
 * Single source of truth for site menu navigation, used by the header and the footer.
 * `key` is the label's message in the Nav namespace. The anchors are the sections' ids and
 * stay the same in every locale, so shared links keep working.
 */
export const NAV_LINKS = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about-us" },
  { key: "projects", href: "#projects" },
  { key: "testimonials", href: "#testimonials" },
  { key: "contact", href: "#contact-us" },
] as const satisfies readonly { key: keyof Messages["Nav"]; href: string }[];
