import type { MetadataRoute } from "next";
import { PORTFOLIO } from "@/data/portfolio";
import { getProfile } from "@/data/profile";
import { SITE_NAME } from "@/lib/site";

// The description comes from the date-aware profile.
export const revalidate = 86400;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PORTFOLIO.name,
    short_name: SITE_NAME,
    description: getProfile(new Date()).description,
    start_url: "/",
    display: "minimal-ui",
    background_color: "#0b0a07",
    theme_color: "#18160f",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
