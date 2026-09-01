import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The resume used to live at /resume.pdf; keep old links (LinkedIn, applications) working.
      {
        source: "/resume.pdf",
        destination: "/Gray_Marshall_Resume.pdf",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
