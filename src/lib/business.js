/**
 * The company's public facts in one place, so every page (and llms.txt) states
 * the same name, address and phone number. Search engines and AI answers rely
 * on these facts being identical everywhere.
 */
export const BRAND = "Urlaub Gosch";

export const OFFICE = {
  name: "Ostsee-Ferienhausvermietung Birgit Gosch",
  owner: "Birgit Gosch",
  street: "Bahnhofstr. 25",
  postalCode: "24217",
  city: "Schönberg (Holstein)",
  region: "Schleswig-Holstein",
  phoneDisplay: "04344 414415",
  phoneHref: "tel:+494344414415",
  phoneSchema: "+49 4344 414415",
  email: "info@urlaub-gosch.de",
  mapsHref:
    "https://www.google.com/maps/dir/?api=1&destination=Bahnhofstr.%2025%2C%2024217%20Sch%C3%B6nberg",
  facebook: "https://www.facebook.com/Ostseeferienhausvermietung",
};

export const FOUNDING_DATE = "2004-04-01";

/** Fields shared by every Organization/LocalBusiness block on the site. */
export function organizationFacts(siteUrl) {
  return {
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: BRAND,
    legalName: OFFICE.name,
    alternateName: ["Urlaub-GOSCH", "Ostsee-Ferienhausvermietung Gosch", OFFICE.name],
    url: `${siteUrl}/`,
    logo: { "@type": "ImageObject", url: `${siteUrl}/urlaub-gosch-logo-v2.png` },
    image: `${siteUrl}/hero/hero.jpeg`,
    foundingDate: FOUNDING_DATE,
    founder: { "@type": "Person", name: OFFICE.owner },
    email: OFFICE.email,
    telephone: OFFICE.phoneSchema,
    address: {
      "@type": "PostalAddress",
      streetAddress: OFFICE.street,
      postalCode: OFFICE.postalCode,
      addressLocality: OFFICE.city,
      addressRegion: OFFICE.region,
      addressCountry: "DE",
    },
    hasMap: OFFICE.mapsHref,
    sameAs: [OFFICE.facebook],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: OFFICE.email,
      telephone: OFFICE.phoneSchema,
      availableLanguage: ["de"],
    },
  };
}
