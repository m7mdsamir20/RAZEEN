import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
  },
  // Metadata always goes in the initial <head>. Streamed, the listing pages'
  // canonical lands in <body>, where Google ignores it, and it reported those
  // pages as duplicates with no canonical.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      {
        // One host only: www served a second copy of the whole site.
        source: "/:path*",
        has: [{ type: "host", value: "www.razeemre.com" }],
        destination: "https://razeemre.com/:path*",
        permanent: true,
      },
    ];
  },
  experimental: {
    // Trades a little build time for a lower peak heap. The shared hosting
    // that builds this project has very little memory to spare.
    webpackMemoryOptimizations: true,
  },
};

export default withNextIntl(nextConfig);
