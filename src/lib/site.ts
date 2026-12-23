import { PORTFOLIO } from "@/data/portfolio";
import { SENIOR_YEAR_START } from "@/data/profile";
import { austinDay } from "@/lib/tenure";

/**
 * Canonical base URL for the site. Used by metadata, sitemap, robots.ts,
 * and JSON-LD schema.
 *
 * Precedence:
 *   1. NEXT_PUBLIC_SITE_URL (manual override, wins in every env)
 *   2. VERCEL_PROJECT_PRODUCTION_URL (set by Vercel on prod builds)
 *   3. https://www.graymarshall.dev (fallback — canonical uses www)
 */
function computeSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.startsWith("http") ? explicit : `https://${explicit}`;
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd}`;
  return "https://www.graymarshall.dev";
}

export const SITE_URL = computeSiteUrl();

export const SITE_NAME = "graymarshall.dev";

/** Day the copy was last edited (YYYY-MM-DD). Set it by hand with each content change. */
export const CONTENT_UPDATED = "2026-12-23";

function nextDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Day the home page last changed: the last edit, or the last time a dated role
 * started or ended, or he became a fourth-year, and the page rewrote itself.
 */
export function homeUpdated(now: Date): string {
  const today = austinDay(now);
  return PORTFOLIO.experience
    .flatMap((role) => [role.start, role.end && nextDay(role.end)])
    .concat(SENIOR_YEAR_START)
    .reduce<string>(
      (latest, day) => (day && day <= today && day > latest ? day : latest),
      CONTENT_UPDATED,
    );
}
