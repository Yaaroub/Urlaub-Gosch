import { safeJsonLd } from "@/lib/activity-seo";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.urlaub-gosch.de").trim().replace(/\/+$/, "");

const DESCRIPTION =
  "Erfahrungen und Bewertungen unserer Gäste: über 1.700 Einträge zu Ferienhäusern und Ferienwohnungen an der Ostsee – Schönberger Strand, Kalifornien, Brasilien und Holm.";

export function guestbookPath(page) {
  return page <= 1 ? "/gaestebuch" : `/gaestebuch/seite/${page}`;
}

export function guestbookMetadata(page) {
  const title = page <= 1
    ? "Gästebuch & Erfahrungen unserer Gäste | Urlaub Gosch"
    : `Gästebuch – Seite ${page} | Urlaub Gosch`;
  return {
    title,
    description: DESCRIPTION,
    keywords: ["Ferienhaus Ostsee Erfahrungen", "Ferienwohnung Ostsee Bewertungen", "Urlaub Gosch Erfahrungen", "Gästebuch Ferienhaus Schönberger Strand"],
    alternates: { canonical: guestbookPath(page) },
    openGraph: {
      title,
      description: DESCRIPTION,
      url: guestbookPath(page),
      siteName: "Urlaub Gosch",
      locale: "de_DE",
      type: "website",
      images: [{ url: "/hero/hero.jpeg", width: 1536, height: 1024, alt: "Ferienhaus an der Ostsee in der Probstei" }],
    },
  };
}

/**
 * The entries are shown as plain text only. Review markup with star ratings is
 * deliberately left out: the old guest book had no ratings, and Google treats
 * reviews a business publishes about itself as "self-serving".
 */
export function guestbookJsonLd({ page }, total) {
  return safeJsonLd({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${guestbookPath(page)}#webpage`,
    url: `${SITE_URL}${guestbookPath(page)}`,
    name: page <= 1 ? "Gästebuch" : `Gästebuch – Seite ${page}`,
    description: `${total} Gästebuch-Einträge über Ferienunterkünfte von Urlaub Gosch an der Ostsee.`,
    inLanguage: "de-DE",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  });
}
