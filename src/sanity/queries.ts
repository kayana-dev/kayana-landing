import { defineQuery } from "next-sanity";

/**
 * A translatable field, in the language of the `$locale` param. English is the base field and
 * Indonesian sits next to it as `<field>_id` (see `localized` in studio/schemaTypes/helpers.ts).
 * Untranslated fields fall back to English.
 */
const t = <Field extends string>(field: Field) =>
  // `as const` keeps the query a literal type, which is how sanityFetch finds its result type
  /* groq */ `"${field}": select($locale == "id" => coalesce(${field}_id, ${field}), ${field})` as const;

const image = /* groq */ `{
  ${t("alt")},
  hotspot,
  crop,
  asset->{ _id, metadata { lqip, dimensions { width, height } } }
}` as const;

const ctaBlock = /* groq */ `{
  ${t("eyebrow")}, ${t("title")}, ${t("body")}, ${t("ctaLabel")}, ${t("note")}
}` as const;

/** Everything the landing page renders, in one request. */
export const HOME_PAGE_QUERY = defineQuery(`{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    siteName, whatsappNumber, whatsappLabel, ${t("bookingLabel")}, email, instagram, location
  },
  "hero": *[_type == "hero" && _id == "hero"][0]{
    ${t("headline")},
    background${image},
    cutouts[]${image},
    credits[]{ _key, ${t("title")}, meta }
  },
  "about": *[_type == "about" && _id == "about"][0]{
    ${t("eyebrow")},
    stats[]{ _key, value, suffix, ${t("label")} },
    ${t("quoteEyebrow")}, ${t("quote")}, attribution
  },
  "home": *[_type == "home" && _id == "home"][0]{
    projects { ${t("eyebrow")}, ${t("title")}, ${t("blurb")}, ${t("ctaLabel")}, ctaHref },
    ctaPrimary${ctaBlock},
    testimonials { ${t("eyebrow")}, ${t("title")}, ${t("blurb")}, background${image} },
    ctaClosing${ctaBlock},
    contact { ${t("eyebrow")}, ${t("title")} }
  },
  "projects": *[_type == "project" && defined(image.asset)] | order(orderRank) {
    _id, ${t("title")}, "category": category->{ ${t("title")} }.title, image${image}
  },
  "testimonials": *[_type == "testimonial"] | order(orderRank) {
    _id, ${t("quote")}, name, ${t("occasion")}
  }
}`);

/** Metadata and structured data — fetched with stega off so it never leaks into <head>. */
export const SEO_QUERY = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  siteName, whatsappNumber, email, instagram, location,
  seo { ${t("title")}, ${t("description")}, "ogImage": ogImage.asset->url }
}`);
