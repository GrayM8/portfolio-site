import type { Metadata } from "next";
import { SITE_NAME } from "./site";

type PageMeta = {
  title: string;
  /** At most 160 characters. */
  description: string;
  /** Path of the page, e.g. "/projects/lsr". */
  path: string;
  type?: "website" | "article";
};

/**
 * Complete metadata for one page. Next replaces `openGraph` as a whole when a
 * page defines it, so every page sets all of it here. The card image is left out
 * on purpose: naming one would override the route's `opengraph-image`.
 */
export function pageMetadata({ title, description, path, type = "website" }: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: "en_US", type },
    twitter: { card: "summary_large_image", title, description },
  };
}
