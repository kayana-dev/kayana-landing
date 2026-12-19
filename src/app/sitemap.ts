import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// In-page anchors aren't separate URLs, so the landing page is the only entry
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
