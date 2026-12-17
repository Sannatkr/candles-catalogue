import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // This project sits inside a folder that has its own stray package-lock.json.
  // Pinning the root keeps Turbopack looking only at our files.
  turbopack: { root: import.meta.dirname },
  // Candles renamed after their link was already out. Permanent, so Google
  // carries the old address over to the new one.
  async redirects() {
    return [
      // The Christmas collection grew into a winter one (Christmas, New Year,
      // Lohri). Not permanent: a Christmas page may come back next year.
      {
        source: "/collections/christmas",
        destination: "/collections/winter-gifts#christmas",
        permanent: false,
      },
      {
        source: "/products/green-lotus-urli-candle",
        destination: "/products/green-pond-urli-candle",
        permanent: true,
      },
      {
        source: "/products/three-tier-pink-urli-candle",
        destination: "/products/three-tier-blush-pink-urli-candle",
        permanent: true,
      },
      {
        source: "/products/three-tier-blue-urli-candle",
        destination: "/products/three-tier-sky-blue-urli-candle",
        permanent: true,
      },
      {
        source: "/products/three-tier-yellow-urli-candle",
        destination: "/products/three-tier-mint-marigold-urli-candle",
        permanent: true,
      },
    ];
  },
  images: {
    // Vercel's free plan resizes only so many photos a month. Past that it
    // answers "402 Payment required" for any size it hasn't made yet, and the
    // photo shows blank. Photos are already sized (1200×1500) when uploaded,
    // so serve them as they are.
    unoptimized: true,
    // The starter artwork in /public/placeholders is SVG. Served sandboxed with
    // scripts disabled, which is what the CSP below enforces.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
};

export default nextConfig;
