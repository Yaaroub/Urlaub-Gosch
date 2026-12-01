import { BLOB_IMAGE_HOST, IMAGE_HOSTS } from "./src/lib/image-hosts.mjs";

const isProd = process.env.NODE_ENV === "production";

/**
 * Old address -> new address. Addresses with umlauts are listed twice:
 * once as typed and once percent-encoded, as browsers and Google send them.
 */
function oldPage(source, destination) {
  const encoded = encodeURI(source);
  return [...new Set([source, encoded])].map((path) => ({ source: path, destination, permanent: true }));
}

// Pages of the old Drupal site (found via the web archive) that have no exact
// counterpart: they lead to the closest new page instead of an error page.
const OLD_PAGES = [
  // Places and regions
  ...oldPage("/schönberger-strand", "/regionen/schoenberg"),
  ...oldPage("/schönberg", "/regionen/schoenberg"),
  ...oldPage("/schönberg-und-schönberger-strand", "/regionen/schoenberg"),
  ...oldPage("/schoenberg", "/regionen/schoenberg"),
  ...oldPage("/brasilien-kalifornien", "/regionen/probstei"),
  ...oldPage("/heidkate", "/regionen/probstei"),
  ...oldPage("/probstei", "/regionen/probstei"),
  ...oldPage("/hohwacht", "/regionen/hohwacht"),
  ...oldPage("/laboe", "/regionen/kieler-foerde"),
  ...oldPage("/laboe-0", "/regionen/kieler-foerde"),
  ...oldPage("/laboe-webcam", "/regionen/kieler-foerde"),
  // Accommodation lists by place -> search on the home page
  { source: "/ferienhaeuser/:ort", destination: "/?location=:ort", permanent: true },
  { source: "/ferienwohnungen/:ort", destination: "/?location=:ort", permanent: true },
  { source: "/ferienhaussuche/:path*", destination: "/", permanent: true },
  { source: "/suchen", destination: "/", permanent: true },
  { source: "/search/:path*", destination: "/", permanent: true },
  ...oldPage("/neue-ferienhäuser", "/"),
  ...oldPage("/urlaub-mit-kind-und-kegel", "/"),
  ...oldPage("/ostsee-kuschelwochen", "/?kuschelwochen=1"),
  ...oldPage("/last-minute", "/angebote"),
  ...oldPage("/unsere-angebote", "/angebote"),
  ...oldPage("/unterseite-angebote", "/angebote"),
  // Guests, owners, company
  ...oldPage("/kontaktformular", "/kontakt"),
  ...oldPage("/informationen-für-vermieter", "/kontakt?anliegen=vermieten"),
  ...oldPage("/informationen-für-gäste", "/ueber-uns"),
  ...oldPage("/informationen-fuer-unsere-gaeste", "/ueber-uns"),
  ...oldPage("/kleine-besonderheiten-für-unsere-gäste", "/ueber-uns"),
  ...oldPage("/kurtaxe", "/ueber-uns"),
  ...oldPage("/ausgezeichnete-qualität", "/ueber-uns"),
  ...oldPage("/unsere-partner", "/ueber-uns"),
  ...oldPage("/wir-suchen-verstärkung", "/ueber-uns"),
  ...oldPage("/wir-bei-facebook", "/ueber-uns"),
  ...oldPage("/unser-newsletter", "/ueber-uns"),
  ...oldPage("/bildergalerie", "/"),
  ...oldPage("/winterpanorama", "/"),
  ...oldPage("/download", "/"),
  ...oldPage("/informationen-zum-corona-virus", "/"),
  ...oldPage("/haftungsausschluss", "/datenschutz"),
  { source: "/guestbook", destination: "/gaestebuch", permanent: true },
  { source: "/guestbook/:path*", destination: "/gaestebuch", permanent: true },
  // Tips, events and month pages -> activities
  ...[
    "/ausflugstipps", "/abenteuerspielplätze", "/angelurlaub", "/einkaufstipps", "/erlebnisbäder",
    "/fördefahrt-nach-laboe", "/fisch-und-meer", "/freizeitparks", "/frischer-geht-es-nicht", "/golfen-der-ostsee",
    "/hafenrundfahrt", "/hamburg", "/holsteinische-schweiz", "/kieler-woche", "/kieler-woche-2009",
    "/kielsailing-city", "/kielsailing-city-tour", "/korntage", "/probsteier-korntage", "/kreuzfahrer-kalender",
    "/kultur-unterhaltung", "/museum", "/museumsbahn-schönberger-strand", "/rathausturm-fahrt", "/reiturlaub",
    "/restaurant-tipps", "/schiffstouren-kiel", "/schlösser", "/segway-tour", "/stadtrundgang", "/strandleben",
    "/tierparks", "/urlaub-mit-dem-fahrrad", "/veranstaltungen", "/veranstaltungskalender", "/wandern",
    "/wellness", "/wochenmärkte", "/wasserqualität",
    "/januar", "/februar", "/märz", "/april", "/mai", "/juni", "/juli", "/august", "/september",
    "/oktober", "/november", "/dezember",
  ].flatMap((path) => oldPage(path, "/aktivitaeten")),
  { source: "/filter/:path*", destination: "/aktivitaeten", permanent: true },
  // Technical Drupal addresses (single pages by number, 360° tours, accounts)
  { source: "/node/:path*", destination: "/", permanent: true },
  { source: "/user/:path*", destination: "/", permanent: true },
  { source: "/_panorama/:path*", destination: "/", permanent: true },
  { source: "/_panorama2/:path*", destination: "/", permanent: true },
];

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
      // Old Drupal site: object pages and overview pages (matched to the new slugs).
      { source: "/ferienhaus/ferienhaus-annalund-kalifornien", destination: "/unterkuenfte/ferienhaus-annalund-kalifornien", permanent: true },
      { source: "/ferienhaus/ferienhaus-bullerbü-ferienpark-holm", destination: "/unterkuenfte/bullerbu", permanent: true },
      { source: "/ferienhaus/ferienhaus-bullerb%C3%BC-ferienpark-holm", destination: "/unterkuenfte/bullerbu", permanent: true },
      { source: "/ferienhaus/ferienhaus-küstenliebe-kalifornien", destination: "/unterkuenfte/ferienhaus-k%C3%BCstenliebe-kalifornien", permanent: true },
      { source: "/ferienhaus/ferienhaus-k%C3%BCstenliebe-kalifornien", destination: "/unterkuenfte/ferienhaus-k%C3%BCstenliebe-kalifornien", permanent: true },
      { source: "/ferienhaus/ferienhaus-kira-schönberger-strand", destination: "/unterkuenfte/kira", permanent: true },
      { source: "/ferienhaus/ferienhaus-kira-sch%C3%B6nberger-strand", destination: "/unterkuenfte/kira", permanent: true },
      { source: "/ferienhaus/ferienhaus-landhaus-meeresbrise-brasilien", destination: "/unterkuenfte/landhaus-meeresbrise-brasilien", permanent: true },
      { source: "/ferienhaus/ferienhaus-landliebe-tr%C3%B6ndel", destination: "/unterkuenfte/landliebe", permanent: true },
      { source: "/ferienhaus/ferienhaus-landliebe-tröndel", destination: "/unterkuenfte/landliebe", permanent: true },
      { source: "/ferienhaus/ferienhaus-leuchtturm-ferienpark-holm", destination: "/unterkuenfte/ferienhaus-leuchtturm", permanent: true },
      { source: "/ferienhaus/ferienhaus-malepartus-kalifornien", destination: "/unterkuenfte/malepartus", permanent: true },
      { source: "/ferienhaus/ferienhaus-malibu-ferienpark-holm", destination: "/unterkuenfte/mailbu", permanent: true },
      { source: "/ferienhaus/ferienhaus-ostseekieker-ferienpark-holm", destination: "/unterkuenfte/ostseekieker", permanent: true },
      { source: "/ferienhaus/ferienhaus-ostseelodge-ferienpark-holm", destination: "/unterkuenfte/ostseelodge", permanent: true },
      { source: "/ferienhaus/ferienhaus-ostseenebel-brasilien", destination: "/unterkuenfte/ostseenebel", permanent: true },
      { source: "/ferienhaus/ferienhaus-ostseeschlingel-ferienpark-holm", destination: "/unterkuenfte/ostseeschlingel", permanent: true },
      { source: "/ferienhaus/ferienhaus-ostseezauber-kalifornien", destination: "/unterkuenfte/ostseezauber", permanent: true },
      { source: "/ferienhaus/ferienhaus-piratennest-kalifornien", destination: "/unterkuenfte/piratennest", permanent: true },
      { source: "/ferienhaus/ferienhaus-sommertraum-kalifornien", destination: "/unterkuenfte/sommertraum", permanent: true },
      { source: "/ferienhaus/ferienhaus-spatzennest-ferienpark-holm", destination: "/unterkuenfte/spatzennest", permanent: true },
      { source: "/ferienhaus/ferienhaus-strandl%C3%BCmmel-ferienpark-holm", destination: "/unterkuenfte/strandlummel", permanent: true },
      { source: "/ferienhaus/ferienhaus-strandlümmel-ferienpark-holm", destination: "/unterkuenfte/strandlummel", permanent: true },
      { source: "/ferienhaus/ferienhaus-strandliebe-kalifornien", destination: "/unterkuenfte/ferienhaus-strandliebe-kalifornien", permanent: true },
      { source: "/ferienhaus/ferienhaus-t%C3%BCterb%C3%BCtel-sch%C3%B6nberg", destination: "/unterkuenfte/tuterbutel", permanent: true },
      { source: "/ferienhaus/ferienhaus-tüterbütel-schönberg", destination: "/unterkuenfte/tuterbutel", permanent: true },
      { source: "/ferienhaus/ferienhaus-villa-mare-kalifornien", destination: "/unterkuenfte/villa-mare", permanent: true },
      { source: "/ferienhaus/ferienhaus-villa-wendtorf", destination: "/unterkuenfte/villa-wendtorf", permanent: true },
      { source: "/ferienhaus/ferienhaus-wittd%C3%BCn-kalifornien", destination: "/unterkuenfte/wittdun", permanent: true },
      { source: "/ferienhaus/ferienhaus-wittdün-kalifornien", destination: "/unterkuenfte/wittdun", permanent: true },
      { source: "/ferienhaus/ferienhaus-woodhuus-ferienpark-holm", destination: "/unterkuenfte/woodhuus", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-achtern-diek-kalifornien", destination: "/unterkuenfte/ferienwohnung-achtern-diek", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-flaschenpost-schönberger-strand", destination: "/unterkuenfte/flaschenpost", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-flaschenpost-sch%C3%B6nberger-strand", destination: "/unterkuenfte/flaschenpost", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-fofftein-kalifornien", destination: "/unterkuenfte/fofftein", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-haifisch-sch%C3%B6nberger-strand", destination: "/unterkuenfte/haifisch", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-haifisch-schönberger-strand", destination: "/unterkuenfte/haifisch", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-meerlächeln-i-kalifornien", destination: "/unterkuenfte/ml-i", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-meerl%C3%A4cheln-i-kalifornien", destination: "/unterkuenfte/ml-i", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-meerl%C3%A4cheln-ii-kalifornien", destination: "/unterkuenfte/ml-ii", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-meerlächeln-ii-kalifornien", destination: "/unterkuenfte/ml-ii", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-ocean-eleven-kalifornien", destination: "/unterkuenfte/ocean-eleven", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-seaside-kalifornien", destination: "/unterkuenfte/seaside", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-seerose-sch%C3%B6nberger-strand", destination: "/unterkuenfte/seerose", permanent: true },
      { source: "/ferienwohnung/ferienwohnung-seerose-schönberger-strand", destination: "/unterkuenfte/seerose", permanent: true },
      { source: "/ferienhaus/:slug*", destination: "/", permanent: true },
      { source: "/ferienwohnung/:slug*", destination: "/", permanent: true },
      { source: "/ferienwohnungen", destination: "/", permanent: true },
      { source: "/ferienhaeuser", destination: "/", permanent: true },
      { source: "/urlaub-mit-hund", destination: "/", permanent: true },
      { source: "/urlaub-mit-kindern", destination: "/", permanent: true },
      { source: "/neue-objekte", destination: "/", permanent: true },
      { source: "/hausfinder/:path*", destination: "/", permanent: true },
      { source: "/vermieterservice", destination: "/kontakt?anliegen=vermieten", permanent: true },
      { source: "/g%C3%A4stebuch", destination: "/gaestebuch", permanent: true },
      { source: "/gästebuch", destination: "/gaestebuch", permanent: true },
      { source: "/gaestebuch/seite/1", destination: "/gaestebuch", permanent: true },
      { source: "/kloenschnack/:path*", destination: "/inspiration", permanent: true },
      { source: "/kloenschnack", destination: "/inspiration", permanent: true },
      // English paths of this site before all addresses were switched to German.
      { source: "/about", destination: "/ueber-uns", permanent: true },
      { source: "/contact", destination: "/kontakt", permanent: true },
      { source: "/offers", destination: "/angebote", permanent: true },
      { source: "/favorites", destination: "/favoriten", permanent: true },
      { source: "/blog", destination: "/inspiration", permanent: true },
      { source: "/blog/:slug", destination: "/inspiration/:slug", permanent: true },
      { source: "/properties/:slug", destination: "/unterkuenfte/:slug", permanent: true },
      ...OLD_PAGES,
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
