import { BLOB_IMAGE_HOST, IMAGE_HOSTS } from "./src/lib/image-hosts.mjs";

const isProd = process.env.NODE_ENV === "production";

/**
 * Content-Security-Policy.
 * Scripts, styles, images, connections and frames are limited to this site and
 * the few services it really uses. Next.js needs inline scripts/styles, so
 * 'unsafe-inline' stays for those two; everything else is locked down.
 */
const csp = [
  "default-src 'self'",
  // Next.js inline bootstrap scripts; eval only for the dev server (hot reload).
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  // Own images, object photos (Blob storage), webcams (after consent).
  `img-src 'self' data: blob: https://${BLOB_IMAGE_HOST} https://www.baltic-sea-webcam.de https://www.ostsee-blick.com`,
  "font-src 'self' data:",
  // Vercel Blob uploads from the admin area. The activity map (MapLibre) only reads /maps on this site.
  `connect-src 'self' https://vercel.com/api/blob/ https://blob.vercel-storage.com https://${BLOB_IMAGE_HOST}${isProd ? "" : " ws: http://localhost:*"}`,
  // MapLibre GL renders in a web worker created from a blob: URL.
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  // Google Maps embed (after consent).
  "frame-src https://www.google.com",
  "media-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allows a verification build next to a running `next dev` (both would share .next otherwise).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  // Old addresses of the previous urlaub-gosch.de site: keep bookmarks and
  // search rankings working after the switch (301 = moved permanently).
  async redirects() {
    return [
      { source: "/%C3%BCber-uns%E2%80%A6", destination: "/ueber-uns", permanent: true },
      { source: "/über-uns…", destination: "/ueber-uns", permanent: true },
      { source: "/über-uns", destination: "/ueber-uns", permanent: true },
      { source: "/unsere-agb", destination: "/agb", permanent: true },
      { source: "/haftungsausschluss-datenschutzerkl%C3%A4rung", destination: "/datenschutz", permanent: true },
      { source: "/haftungsausschluss-datenschutzerklärung", destination: "/datenschutz", permanent: true },
      { source: "/last-minute-angebote", destination: "/angebote", permanent: true },
      { source: "/ausflugsziele", destination: "/aktivitaeten", permanent: true },
      { source: "/die-region", destination: "/regionen/probstei", permanent: true },
      // English paths of this site before all addresses were switched to German.
      { source: "/about", destination: "/ueber-uns", permanent: true },
      { source: "/contact", destination: "/kontakt", permanent: true },
      { source: "/offers", destination: "/angebote", permanent: true },
      { source: "/favorites", destination: "/favoriten", permanent: true },
      { source: "/blog", destination: "/inspiration", permanent: true },
      { source: "/blog/:slug", destination: "/inspiration/:slug", permanent: true },
      { source: "/properties/:slug", destination: "/unterkuenfte/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
        ],
      },
      {
        // The technical *.vercel.app address must never show up in search engines
        // (duplicate of the main domain, and it should not be discoverable).
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        // Private pages and authenticated endpoints must not enter browser or proxy caches.
        source: "/:area(admin|favorites)/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/api/:area(admin|auth|contact|booking-request)/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },

  images: {
    deviceSizes: [360, 640, 768, 1024, 1280, 1536, 1920, 2560, 3840],
    imageSizes: [96, 160, 256, 384, 640],
    // Every quality value used in src/ must be listed here (required from Next 16).
    qualities: [70, 72, 74, 75, 76, 78, 80, 82, 85, 90],
    // Only our own image sources; foreign hosts could otherwise use the image optimizer at our cost.
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
