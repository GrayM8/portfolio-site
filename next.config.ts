import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
    ];
  },
};

export default nextConfig;
