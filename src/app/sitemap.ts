import type { MetadataRoute } from "next";
import { getAllProjectSlugs } from "@/data/portfolio";
import { CONTENT_UPDATED, homeUpdated, SITE_URL } from "@/lib/site";

// The home page changes on its own when a role starts or ends.
export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: homeUpdated(new Date()) },
    ...getAllProjectSlugs().map((slug) => ({
      url: `${SITE_URL}/projects/${slug}`,
      lastModified: CONTENT_UPDATED,
    })),
    { url: `${SITE_URL}/tui`, lastModified: homeUpdated(new Date()) },
  ];
}
