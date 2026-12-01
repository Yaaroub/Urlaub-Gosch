import prisma from "@/lib/db";
import { regions } from "@/lib/regions";
import { BRAND, FOUNDING_DATE, OFFICE } from "@/lib/business";
import { guestbookCount, guestbookYears } from "@/lib/guestbook";

/**
 * /llms.txt – a short, plain fact sheet for AI search and answer engines
 * (see llmstxt.org). It only repeats public information from the website and
 * reads the list of accommodations; nothing is written.
 */

export const revalidate = 86400;

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.urlaub-gosch.de").trim().replace(/\/+$/, "");

async function loadProperties() {
  try {
    return await prisma.property.findMany({
      select: { slug: true, title: true, location: true, maxPersons: true, dogsAllowed: true },
      orderBy: { title: "asc" },
    });
  } catch {
    // Without the database the fact sheet is still useful.
    return [];
  }
}

function line(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export async function GET() {
  const properties = await loadProperties();
  const since = FOUNDING_DATE.slice(0, 4);

  const text = [
    `# ${BRAND}`,
    "",
    `> ${BRAND} (${OFFICE.name}) vermittelt und betreut seit ${since} Ferienhäuser und Ferienwohnungen an der Ostsee in Schleswig-Holstein – vor allem in der Probstei (Schönberger Strand, Kalifornien, Brasilien, Holm) und an der Hohwachter Bucht. Gäste werden persönlich betreut, die Schlüsselübergabe erfolgt im Büro in ${OFFICE.city}.`,
    "",
    "## Fakten",
    "",
    `- Anbieter: ${OFFICE.name}, Inhaberin ${OFFICE.owner}`,
    `- Büro: ${OFFICE.street}, ${OFFICE.postalCode} ${OFFICE.city}, ${OFFICE.region}, Deutschland`,
    `- Telefon: ${OFFICE.phoneDisplay}`,
    `- E-Mail: ${OFFICE.email}`,
    `- Tätig seit: ${since}`,
    properties.length ? `- Unterkünfte: ${properties.length} Ferienhäuser und Ferienwohnungen` : null,
    properties.length ? `- Hunde erlaubt in: ${properties.filter((p) => p.dogsAllowed).length} Unterkünften` : null,
    "- Buchung: Informations- oder Buchungsanfrage direkt auf der Seite der jeweiligen Unterkunft",
    "- Leistungen für Eigentümer: Vermietung, Gästebetreuung, Reinigung, Objektkontrolle, Wäsche- und Hausmeisterservice",
    "",
    "## Wichtige Seiten",
    "",
    `- [Alle Unterkünfte](${SITE_URL}/): Ferienhäuser und Ferienwohnungen mit Suche nach Ort, Personen und Hund`,
    `- [Angebote / Last Minute](${SITE_URL}/angebote): kurzfristig verfügbare Unterkünfte mit Rabatt`,
    `- [Über uns](${SITE_URL}/ueber-uns): Geschichte, Team, Büro und Leistungen`,
    `- [Aktivitäten](${SITE_URL}/aktivitaeten): Ausflugsziele, Restaurants und Familienaktivitäten mit Karte`,
    `- [Inspiration](${SITE_URL}/inspiration): Urlaubstipps für die Ostsee`,
    `- [Gästebuch](${SITE_URL}/gaestebuch): ${guestbookCount().toLocaleString("de-DE")} Erfahrungsberichte von Gästen seit ${guestbookYears().from}`,
    `- [Kontakt](${SITE_URL}/kontakt)`,
    "",
    "## Regionen",
    "",
    ...regions.map((region) => `- [${line(region.title)}](${SITE_URL}/regionen/${encodeURIComponent(region.slug)})`),
    "",
    properties.length ? "## Unterkünfte" : null,
    properties.length ? "" : null,
    ...properties.map((p) => {
      const facts = [line(p.location), p.maxPersons ? `bis ${p.maxPersons} Personen` : null, p.dogsAllowed ? "Hund erlaubt" : null]
        .filter(Boolean)
        .join(", ");
      return `- [${line(p.title)}](${SITE_URL}/unterkuenfte/${encodeURIComponent(p.slug)}): ${facts}`;
    }),
    "",
  ]
    .filter((entry) => entry !== null)
    .join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
