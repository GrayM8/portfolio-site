import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const isPreview = process.env.VERCEL_ENV === "preview";

/**
 * Everything the site loads is same-origin except the masthead weather call:
 * PostHog goes through /ingest, Vercel Analytics and Speed Insights through
 * /_vercel, and next/font self-hosts the fonts.
 *
 * Scripts need 'unsafe-inline' because Next streams page data in inline scripts
 * whose content changes with every regeneration. A nonce would allow them
 * without it, but only by rendering every page on request.
 */
function contentSecurityPolicy(): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "media-src": ["'self'"],
    "connect-src": ["'self'", "https://api.open-meteo.com"],
    // PostHog's session recorder can start a worker from a blob.
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "frame-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  if (isDev) {
    // React's error overlay evaluates code, and the analytics packages load debug builds.
    directives["script-src"].push("'unsafe-eval'", "https://va.vercel-scripts.com");
    directives["connect-src"].push("ws:");
  }
  if (isPreview) {
    // The comment toolbar Vercel adds to preview deployments.
    directives["script-src"].push("https://vercel.live");
    directives["style-src"].push("https://vercel.live");
    directives["img-src"].push("https://vercel.live", "https://vercel.com");
    directives["font-src"].push("https://vercel.live", "https://assets.vercel.com");
    directives["connect-src"].push("https://vercel.live", "wss://ws-us3.pusher.com");
    directives["frame-src"] = ["https://vercel.live"];
  }

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Cards are prerendered, but Vercel may run this route again if a cached copy is evicted.
  outputFileTracingIncludes: {
    "/projects/[slug]/opengraph-image": ["./public/assets/*.{webp,jpg}"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Logos and tiles, screenshots, the portrait.
    qualities: [75, 90, 100],
    // Content is at most 1440px wide, so nothing needs the default 2048 and 3840 variants.
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [32, 64, 96, 128, 256, 384],
    // Vercel counts every expiry as a new transformation, so keep variants for a month.
    minimumCacheTTL: 2678400,
    localPatterns: [{ pathname: "/assets/**", search: "" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // File names carry no hash, so a replaced file must be picked up within a day.
        source: "/assets/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // The resume is no longer served. Old links (LinkedIn, applications) land on the home page.
      {
        source: "/resume.pdf",
        destination: "/",
        permanent: false,
      },
      {
        source: "/Gray_Marshall_Resume.pdf",
        destination: "/",
        permanent: false,
      },
      // The PitLane site is now part of the PitLane case study.
      {
        source: "/projects/pitlane-site",
        destination: "/projects/pitlane",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
