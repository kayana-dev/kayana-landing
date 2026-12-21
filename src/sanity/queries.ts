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

/** Everything the landing page renders, in one request. */
export const HOME_PAGE_QUERY = defineQuery(`{
  "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{
    siteName, whatsappNumber, whatsappLabel, ${t("bookingLabel")}, email, instagram, location
  },
  "hero": *[_type == "hero" && _id == "hero"][0]{
    ${t("headline")},
    ${t("subline")},
    photo${image}
  },
  "home": *[_type == "home" && _id == "home"][0]{
    projects { ${t("title")}, ${t("ctaLabel")}, ctaHref },
    story { ${t("title")}, photos[]{ _key, ...${image} } },
    behindTheScenes { ${t("title")}, photos[]{ _key, ...${image} } },
    selection {
      ${t("title")}, ${t("body")},
      photos[]{ _key, ...${image}, "filename": asset->originalFilename }
    },
    albums {
      ${t("title")}, ${t("body")}, size, ${t("ctaLabel")}, ${t("makerNote")},
      items[]{ _key, cover${image}, left${image}, right${image} }
    },
    testimonials { ${t("title")} },
    contact { ${t("title")} }
  },
  "projects": *[_type == "project" && defined(image.asset)] | order(orderRank) {
    _id, image${image}
  },
  "testimonials": *[_type == "testimonial"] | order(orderRank)[0...9] {
    _id, ${t("quote")}, name, ${t("occasion")}
  }
}`);

/** Metadata and structured data — fetched with stega off so it never leaks into <head>. */
export const SEO_QUERY = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  siteName, whatsappNumber, email, instagram, location,
  seo { ${t("title")}, ${t("description")}, "ogImage": ogImage.asset->url }
}`);
