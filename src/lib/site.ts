/**
 * Public origin for canonical URLs, the sitemap and share images. Server-only: on Vercel it
 * follows the project's production domain, so a custom domain needs no code change.
 * NEXT_PUBLIC_SITE_URL overrides it.
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://kayanamoment.vercel.app"),
).origin;
