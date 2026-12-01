import { getMinimumNightlyPrice } from "@/lib/min-nightly-price";
import HuggedHeartIcon from "@/components/HuggedHeartIcon";
import { getKuschelwochenPeriods, formatKuschelwochenPeriod } from "@/lib/kuschelwochen-periods";
// src/app/properties/[slug]/page.jsx

import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  CalendarDays,
  ChevronLeft,
  Dog,
  Euro,
  Images as ImagesIcon,
  MapPin,
  Users,
} from "lucide-react";

import prisma from "@/lib/db";
import { formatGuestbookDate, guestbookForProperty } from "@/lib/guestbook";

import AmenitiesList from "@/components/AmenitiesList";
import BookingBox from "@/components/BookingBox";
import BookingCalendar from "@/components/BookingCalendar";
import Gallery from "@/components/Gallery";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import StickyBookingSidebar from "@/components/StickyBookingSidebar";
import PropertyPricePeriods from "@/components/PropertyPricePeriods";
import MarkdownContent from "@/components/MarkdownContent";

// Die Seite wird statisch ausgeliefert
// und spätestens alle 5 Minuten aktualisiert.
export const revalidate = 300;
export const dynamicParams = true;

/* ============================================================================
   FORMATTER
============================================================================ */

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Berlin",
});

const currencyFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});


/* ============================================================================
   OSTSEE-KUSCHELWOCHEN
============================================================================ */



function NoSmokingIcon({
  className = "h-4 w-4",
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="1.8"
      />

      <path
        d="M6 15.2H16.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M16.5 13.6V16.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M13.5 9.5C13.5 8.3 15 8.1 15 6.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      <path
        d="M5.7 5.7L18.3 18.3"
        stroke="#f87171"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MobileHeroInfo({
  ariaLabel,
  children,
  content,
  tone = "default",
}) {
  const triggerTone =
    tone === "rose"
      ? "bg-rose-600 text-white ring-rose-400/30"
      : "bg-white/15 text-white ring-white/15";

  return (
    <details className="group relative min-w-0 sm:hidden">
      <summary
        aria-label={ariaLabel}
        className={`
          flex
          h-10
          min-w-10
          cursor-pointer
          list-none
          items-center
          justify-center
          gap-1.5
          rounded-full
          px-2.5
          touch-manipulation
          select-none
          backdrop-blur-md
          ring-1
          transition
          hover:bg-white/25
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-white
          [&::-webkit-details-marker]:hidden
          ${triggerTone}
        `}
      >
        {children}
      </summary>

      <span
        role="tooltip"
        className="
          pointer-events-none
          absolute
          bottom-[calc(100%+9px)]
          left-1/2
          z-[80]
          w-max
          max-w-[min(280px,calc(100vw-24px))]
          -translate-x-1/2
          translate-y-1
          rounded-xl
          bg-white
          px-3
          py-2
          text-center
          text-xs
          font-semibold
          leading-5
          text-slate-800
          opacity-0
          shadow-[0_14px_40px_rgba(15,23,42,0.28)]
          ring-1
          ring-black/5
          transition-all
          duration-150
          group-hover:translate-y-0
          group-hover:opacity-100
          group-focus-within:translate-y-0
          group-focus-within:opacity-100
          group-open:translate-y-0
          group-open:opacity-100
        "
      >
        {content}

        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white ring-1 ring-black/5"
        />
      </span>
    </details>
  );
}

function KuschelwochenHeroBadge({ periods }) {
  return (
    <span className="group/kuschel relative inline-flex basis-full sm:basis-auto">
      <button
        type="button"
        aria-describedby="kuschelwochen-hero-info"
        className="
          inline-flex
          min-h-8
          items-center
          gap-1.5
          rounded-full
          bg-amber-300
          px-3
          py-1.5
          text-xs
          font-bold
          text-amber-950
          shadow-sm
          ring-1
          ring-amber-200/90
          transition
          hover:bg-amber-200
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-white
          focus-visible:ring-offset-2
          focus-visible:ring-offset-slate-900
        "
      >
        <HuggedHeartIcon
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0"
        />

        Ostsee-Kuschelwochen
      </button>

      <span
        id="kuschelwochen-hero-info"
        role="tooltip"
        className="
          pointer-events-none
          absolute
          bottom-[calc(100%+10px)]
          left-0
          z-[70]
          w-[min(320px,calc(100vw-48px))]
          translate-y-1
          rounded-2xl
          border
          border-amber-200
          bg-white
          p-3.5
          text-left
          text-slate-700
          opacity-0
          shadow-[0_20px_60px_rgba(15,23,42,0.28)]
          transition-all
          duration-200
          group-hover/kuschel:pointer-events-auto
          group-hover/kuschel:translate-y-0
          group-hover/kuschel:opacity-100
          group-focus-within/kuschel:pointer-events-auto
          group-focus-within/kuschel:translate-y-0
          group-focus-within/kuschel:opacity-100
        "
      >
        <span
          aria-hidden="true"
          className="
            absolute
            -bottom-2
            left-7
            h-4
            w-4
            rotate-45
            border-b
            border-r
            border-amber-200
            bg-white
          "
        />

        <span className="relative block">
          <span className="flex items-center gap-2 text-sm font-bold text-slate-950">
            <HuggedHeartIcon
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-amber-700"
            />

            Ostsee-Kuschelwochen
          </span>

          <span className="mt-1.5 block text-[11px] leading-[18px] text-slate-600">
            Genießen Sie unsere attraktiven Ostsee-Kuschelwochen und
            profitieren Sie von unserem exklusiven Urlaubsangebot.
          </span>

          <span className="mt-2.5 block rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-100">
            <strong className="block text-xs leading-5 text-amber-950">
              7 Nächte buchen – nur 6 Nächte bezahlen
            </strong>

            <span className="block text-[10px] font-semibold text-amber-700">
              oder
            </span>

            <strong className="block text-xs leading-5 text-amber-950">
              14 Nächte buchen – nur 12 Nächte bezahlen
            </strong>
          </span>

          <span className="mt-2.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Aktionszeiträume
          </span>

          <span className="mt-1.5 grid gap-1">
            {periods.map((period) => (
              <span
                key={period}
                className="flex items-center gap-2 text-[11px] font-medium leading-4 text-slate-700"
              >
                <CalendarDays
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-amber-700"
                />

                {period}
              </span>
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}

/* ============================================================================
   LAST-MINUTE
============================================================================ */

function getLastMinuteType(offer) {
  return offer?.discountType === "FIXED"
    ? "FIXED"
    : "PERCENT";
}

function getLastMinuteSaving(offer, basePrice) {
  if (!offer) {
    return 0;
  }

  const base = Math.max(
    0,
    Number(basePrice) || 0,
  );

  /*
   * FESTER BETRAG
   *
   * Beispiel:
   * Normalpreis = 150 €
   * Rabatt      = 25 €
   * Ersparnis   = 25 €
   */
  if (
    getLastMinuteType(offer) ===
    "FIXED"
  ) {
    const amount = Math.max(
      0,
      Number(
        offer.discountAmount,
      ) || 0,
    );

    /*
     * Rabatt darf den Preis
     * nicht unter 0 € drücken.
     */
    return base > 0
      ? Math.min(
          base,
          amount,
        )
      : amount;
  }

  /*
   * PROZENT
   *
   * Beispiel:
   * Normalpreis = 150 €
   * Rabatt      = 20 %
   * Ersparnis   = 30 €
   */
  const percent = Math.min(
    100,
    Math.max(
      0,
      Number(
        offer.discount,
      ) || 0,
    ),
  );

  return base > 0
    ? base *
        (percent / 100)
    : percent;
}

/*
 * Falls mehrere Last-Minute-Angebote
 * gleichzeitig laufen, wird für die
 * öffentliche Anzeige das Angebot mit
 * der größten Ersparnis genommen.
 *
 * Die eigentliche exakte Preisberechnung
 * je Nacht passiert weiterhin in /api/price.
 */
function getBestLastMinuteOffer(
  offers,
  basePrice,
) {
  if (
    !Array.isArray(offers) ||
    offers.length === 0
  ) {
    return null;
  }

  return offers.reduce(
    (best, offer) => {
      if (!best) {
        return offer;
      }

      const currentSaving =
        getLastMinuteSaving(
          offer,
          basePrice,
        );

      const bestSaving =
        getLastMinuteSaving(
          best,
          basePrice,
        );

      return currentSaving >
        bestSaving
        ? offer
        : best;
    },
    null,
  );
}

/*
 * Bevorzugt ein aktuell laufendes Angebot.
 *
 * Falls momentan keines läuft,
 * wird das nächste zukünftige Angebot
 * angezeigt.
 */
function getDisplayedLastMinuteOffer(
  offers,
  basePrice,
) {
  if (
    !Array.isArray(offers) ||
    offers.length === 0
  ) {
    return null;
  }

  const now = new Date();

  const runningOffers =
    offers.filter(
      (offer) =>
        new Date(
          offer.startDate,
        ) <= now &&
        new Date(
          offer.endDate,
        ) > now,
    );

  if (
    runningOffers.length >
    0
  ) {
    return getBestLastMinuteOffer(
      runningOffers,
      basePrice,
    );
  }

  /*
   * Angebote kommen bereits
   * nach Startdatum sortiert.
   */
  return offers[0];
}

/*
 * Kurze Darstellung fürs Badge.
 *
 * Prozent:
 * −20%
 *
 * Fest:
 * −25 €
 */
function getLastMinuteValueLabel(
  offer,
) {
  if (!offer) {
    return "";
  }

  if (
    getLastMinuteType(offer) ===
    "FIXED"
  ) {
    return `−${compactCurrencyFormatter.format(
      Number(
        offer.discountAmount,
      ) || 0,
    )}`;
  }

  return `−${
    Number(
      offer.discount,
    ) || 0
  }%`;
}

/*
 * Ausführliche Darstellung.
 *
 * Prozent:
 * 20% Rabatt
 *
 * Fest:
 * 25 € Rabatt pro Nacht
 */
function getLastMinuteDescription(
  offer,
) {
  if (!offer) {
    return "";
  }

  if (
    getLastMinuteType(offer) ===
    "FIXED"
  ) {
    return `${compactCurrencyFormatter.format(
      Number(
        offer.discountAmount,
      ) || 0,
    )} Rabatt pro Nacht`;
  }

  return `${
    Number(
      offer.discount,
    ) || 0
  }% Rabatt`;
}

/* ============================================================================
   TEXT / SEO
============================================================================ */

function cleanText(
  value = "",
) {
  return String(value || "")
    .replace(
      /\s+/g,
      " ",
    )
    .trim();
}

/**
 * Entfernt die wichtigsten Markdown-Zeichen für Meta-Description
 * und strukturierte Daten. Der sichtbare Inhalt wird weiterhin
 * vollständig mit MarkdownContent gerendert.
 */
function stripMarkdown(
  value = "",
) {
  return cleanText(
    String(value || "")
      // Bilder -> Alt-Text
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      // Links -> sichtbarer Linktext
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      // Überschriften
      .replace(/^#{1,6}\s+/gm, "")
      // Blockquotes
      .replace(/^>\s?/gm, "")
      // Listenmarker
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*\d+[.)]\s+/gm, "")
      // Fett, kursiv, durchgestrichen, Inline-Code
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(\*|_)(.*?)\1/g, "$2")
      .replace(/~~(.*?)~~/g, "$1")
      .replace(/`{1,3}([^`]*)`{1,3}/g, "$1")
      // Horizontale Linien
      .replace(/^\s*([-*_])(?:\s*\1){2,}\s*$/gm, "")
      // Tabellen-Trennzeilen
      .replace(/^\s*\|?\s*:?-{3,}.*$/gm, "")
      // Übrig gebliebene Tabellen-Pipes als Leerzeichen
      .replace(/\|/g, " "),
  );
}

// Amenities guests search for, in order of how strongly they sell a stay.
const KEY_AMENITIES = ["Sauna", "Whirlpool", "Kamin", "Meerblick", "Strandkorb", "Garten", "Terrasse", "Balkon", "WLAN", "Spülmaschine", "Waschmaschine"];

function propertyKind(property) {
  return /wohnung|apartment|appartement/i.test(property.title) ? "Ferienwohnung" : "Ferienhaus";
}

function minPriceOf(property) {
  const periods = (property.pricePeriods || []).map((period) => ({
    startDate: period.startDate.toISOString(),
    endDate: period.endDate.toISOString(),
    pricePerNight: Number(period.pricePerNight),
  }));
  return getMinimumNightlyPrice(periods);
}

/**
 * Search snippet built from facts guests search for:
 * "Ferienhaus Achnasheen in Schönberger Strand an der Ostsee: bis 8 Personen,
 *  Hund erlaubt, Sauna, Kamin, WLAN. Ab 110 € pro Nacht – direkt bei Urlaub Gosch anfragen."
 */
function createMetaDescription(
  property,
) {
  const { locality } = postalAddressParts(property.address, property.location);
  const names = (property.amenities || []).map((amenity) => cleanText(amenity.name).toLowerCase());
  const highlights = KEY_AMENITIES.filter((key) => names.some((name) => name.includes(key.toLowerCase()))).slice(0, 3);
  const price = minPriceOf(property);
  const name = cleanText(property.title);
  const place = locality && !name.toLowerCase().includes(locality.toLowerCase()) ? ` in ${locality}` : "";
  const cta = price !== null ? `Ab ${Math.round(price)} € pro Nacht – direkt anfragen.` : "Verfügbarkeit prüfen und direkt anfragen.";
  // Drop amenities from the end until the snippet fits without being cut off.
  for (let count = highlights.length; count >= 0; count -= 1) {
    const facts = [
      property.maxPersons ? `bis ${property.maxPersons} Personen` : null,
      property.dogsAllowed ? "Hund erlaubt" : null,
      ...highlights.slice(0, count),
    ].filter(Boolean);
    const text = `${name}${place} an der Ostsee${facts.length ? `: ${facts.join(", ")}` : ""}. ${cta}`;
    if (text.length <= 158 || count === 0) {
      return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
    }
  }
  return name;
}

/** Search terms for this accommodation (used for the keywords meta tag). */
function propertyKeywords(property) {
  const { locality } = postalAddressParts(property.address, property.location);
  const kind = propertyKind(property);
  return [
    cleanText(property.title),
    locality ? `${kind} ${locality}` : null,
    `${kind} Ostsee`,
    property.dogsAllowed ? `${kind} Ostsee mit Hund` : null,
    locality && property.dogsAllowed ? `${kind} ${locality} mit Hund` : null,
    "Ferienunterkunft Ostsee",
    "Urlaub Gosch",
  ].filter(Boolean);
}

function containsLocation(
  value,
  location,
) {
  const haystack =
    cleanText(value).toLocaleLowerCase(
      "de-DE",
    );

  const needle =
    cleanText(location).toLocaleLowerCase(
      "de-DE",
    );

  if (!haystack || !needle) {
    return false;
  }

  return haystack.includes(needle);
}

/**
 * Splits the stored address ("Seebrückenweg 15, 24217 Schönberger Strand") and
 * location ("24217 Schönberger Strand") into clean schema.org address fields.
 */
function postalAddressParts(address, location) {
  const loc = cleanText(location);
  const match = loc.match(/^(\d{5})\s+(.+)$/);
  const postalCode = match?.[1] || cleanText(address).match(/(\d{5})/)?.[1] || null;
  const locality = match?.[2] || loc.replace(/^\d{5}\s*/, "");
  let street = cleanText(address);
  if (street) {
    street = street.split(",")[0].trim();
    if (/^\d{5}/.test(street) || street === locality) street = "";
  }
  return { street, postalCode, locality };
}

/** "Ferienhaus Achnasheen Schönberger Strand" + "24217 Schönberger Strand" → no repeated place. */
function seoTitle(property) {
  const { locality } = postalAddressParts(property.address, property.location);
  const name = cleanText(property.title);
  const withPlace = locality && !name.toLowerCase().includes(locality.toLowerCase()) ? `${name}, ${locality}` : name;
  return `${withPlace} | Urlaub Gosch`;
}

function getDisplayAddress(
  address,
  location,
) {
  const cleanAddress =
    cleanText(address);

  const cleanLocation =
    cleanText(location);

  if (!cleanAddress) {
    return cleanLocation;
  }

  if (
    !cleanLocation ||
    containsLocation(
      cleanAddress,
      cleanLocation,
    )
  ) {
    return cleanAddress;
  }

  return `${cleanAddress}, ${cleanLocation}`;
}

function getSiteUrl() {
  return (
    process.env
      .NEXT_PUBLIC_SITE_URL ||
    ""
  ).replace(
    /\/+$/,
    "",
  );
}

function toAbsoluteUrl(
  value,
) {
  if (!value) {
    return undefined;
  }

  if (
    /^https?:\/\//i.test(
      value,
    )
  ) {
    return value;
  }

  const siteUrl =
    getSiteUrl();

  if (!siteUrl) {
    return undefined;
  }

  return `${siteUrl}${
    value.startsWith("/")
      ? ""
      : "/"
  }${value}`;
}

/* ============================================================================
   PROPERTY LADEN
============================================================================ */

/*
 * React cache verhindert eine doppelte
 * Prisma-Abfrage zwischen Metadata
 * und Seite.
 */
const getProperty = cache(
  async (slug) => {
    const today =
      new Date();

    return prisma.property.findUnique(
      {
        where: {
          slug,
        },

        // Private calendar subscription data is never loaded on the public page,
        // so it can never end up in the HTML by accident.
        omit: {
          icalUrl: true,
          icalUpdatedAt: true,
          icalLastRunAt: true,
        },

        include: {
          amenities: true,

          images: {
            orderBy: {
              sort: "asc",
            },
          },

          pricePeriods: {
            where: {
              endDate: {
                gt: today,
              },
            },

            orderBy: {
              startDate:
                "asc",
            },
          },

          extras: true,

          /*
           * Prozent UND feste Beträge
           * werden vollständig geladen.
           */
          lastMinuteOffers: {
            where: {
              endDate: {
                gt: today,
              },
            },

            /*
             * Nicht mehr nach discount sortieren,
             * weil FIXED in discount = 0 hat.
             */
            orderBy: [
              {
                startDate:
                  "asc",
              },
              {
                id: "asc",
              },
            ],
          },
        },
      },
    );
  },
);

/* ============================================================================
   STATIC PARAMS
============================================================================ */

export async function generateStaticParams() {
  const properties =
    await prisma.property.findMany(
      {
        select: {
          slug: true,
        },
      },
    );

  return properties.map(
    ({ slug }) => ({
      slug,
    }),
  );
}

/* ============================================================================
   METADATA
============================================================================ */

export async function generateMetadata({
  params,
}) {
  const { slug } =
    await params;

  const property =
    await getProperty(
      slug,
    );

  if (!property) {
    return {
      title:
        "Unterkunft nicht gefunden | Urlaub Gosch",

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    seoTitle(property);

  const description =
    createMetaDescription(
      property,
    );

  const canonicalPath =
    `/unterkuenfte/${encodeURIComponent(
      property.slug,
    )}`;

  const canonicalUrl =
    toAbsoluteUrl(
      canonicalPath,
    ) || canonicalPath;

  const mainImage =
    property.images[0]
      ?.url;

  const images =
    mainImage
      ? [
          {
            url: mainImage,
            width: 1200,
            height: 630,

            alt:
              property
                .images[0]
                ?.alt ||
              property.title,
          },
        ]
      : [];

  return {
    title,
    description,
    keywords: propertyKeywords(property),

    alternates: {
      canonical:
        canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,

        "max-image-preview":
          "large",

        "max-snippet":
          -1,

        "max-video-preview":
          -1,
      },
    },

    openGraph: {
      title,
      description,
      url: canonicalUrl,

      siteName:
        "Urlaub Gosch",

      locale:
        "de_DE",

      type:
        "website",

      images,
    },

    twitter: {
      card:
        "summary_large_image",

      title,
      description,

      images:
        mainImage
          ? [mainImage]
          : [],
    },
  };
}

/* ============================================================================
   PAGE
============================================================================ */

export default async function PropertyPage({
  params,
}) {
  const { slug } =
    await params;

  const property =
    await getProperty(
      slug,
    );

  if (!property) {
    notFound();
  }

  const kuschelwochenPeriods = property.kuschelwochenEnabled
    ? (await getKuschelwochenPeriods()).map(formatKuschelwochenPeriod)
    : [];

  const displayAddress =
    getDisplayAddress(
      property.address,
      property.location,
    );

  /* --------------------------------------------------------------------------
     PREISZEITEN
  -------------------------------------------------------------------------- */

  const publicPricePeriods =
    property.pricePeriods.map(
      (period) => ({
        id: period.id,

        startDate:
          period.startDate.toISOString(),

        endDate:
          period.endDate.toISOString(),

        pricePerNight:
          Number(
            period.pricePerNight,
          ),
      }),
    );

  const minNightlyPrice = getMinimumNightlyPrice(publicPricePeriods);

  const guestVoices = guestbookForProperty(property.slug, 3);

  /* --------------------------------------------------------------------------
     LAST MINUTE
  -------------------------------------------------------------------------- */

  const activeLm =
    getDisplayedLastMinuteOffer(
      property.lastMinuteOffers,
      minNightlyPrice,
    );

  /* --------------------------------------------------------------------------
     NEBENKOSTEN
  -------------------------------------------------------------------------- */

  const fees =
    property.extras.map(
      (extra) => ({
        id: extra.id,

        name:
          extra.title,

        isDaily:
          extra.isDaily,

        price:
          Number(
            extra.amount,
          ) / 100,
      }),
    );

  /* --------------------------------------------------------------------------
     SEO / JSON-LD
  -------------------------------------------------------------------------- */

  const canonicalPath =
    `/unterkuenfte/${encodeURIComponent(
      property.slug,
    )}`;

  const canonicalUrl =
    toAbsoluteUrl(
      canonicalPath,
    );

  // Structured data gets the full text; the meta description is the short snippet.
  const description =
    stripMarkdown(property.description) ||
    createMetaDescription(
      property,
    );

  const imageUrls =
    property.images
      .map(
        (image) =>
          toAbsoluteUrl(
            image.url,
          ) ||
          image.url,
      )
      .filter(Boolean);

  const addressParts =
    postalAddressParts(property.address, property.location);

  const amenityFeature =
    property.amenities
      .map((amenity) => cleanText(amenity.name))
      .filter(Boolean)
      .map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true }));

  const vacationRentalJsonLd =
    {
      "@context":
        "https://schema.org",

      "@type":
        "VacationRental",

      name:
        property.title,

      description,

      identifier:
        String(
          property.id,
        ),

      ...(canonicalUrl
        ? {
            url:
              canonicalUrl,
          }
        : {}),

      ...(imageUrls.length >
      0
        ? {
            image:
              imageUrls,
          }
        : {}),

      address: {
        "@type":
          "PostalAddress",
        ...(addressParts.street ? { streetAddress: addressParts.street } : {}),
        ...(addressParts.postalCode ? { postalCode: addressParts.postalCode } : {}),
        addressLocality: addressParts.locality,
        addressRegion: "Schleswig-Holstein",
        addressCountry:
          "DE",
      },

      ...(Number.isFinite(property.lat) && Number.isFinite(property.lng)
        ? {
            geo: { "@type": "GeoCoordinates", latitude: property.lat, longitude: property.lng },
            latitude: property.lat,
            longitude: property.lng,
          }
        : {}),

      // Google's vacation rental data expects the rented unit itself here.
      containsPlace: {
        "@type": "Accommodation",
        additionalType: "EntirePlace",
        occupancy: { "@type": "QuantitativeValue", value: property.maxPersons },
        ...(amenityFeature.length ? { amenityFeature } : {}),
      },

      occupancy: {
        "@type":
          "QuantitativeValue",

        maxValue:
          property.maxPersons,
      },

      ...(amenityFeature.length ? { amenityFeature } : {}),

      provider: {
        "@type": "Organization",
        "@id": toAbsoluteUrl("/#organization") || undefined,
        name: "Urlaub Gosch",
        telephone: "+49 4344 414415",
      },

      petsAllowed:
        Boolean(
          property.dogsAllowed,
        ),

      ...(minNightlyPrice !==
      null
        ? {
            offers: {
              "@type":
                "AggregateOffer",

              priceCurrency:
                "EUR",

              lowPrice:
                minNightlyPrice.toFixed(
                  2,
                ),

              availability:
                "https://schema.org/InStock",
            },
          }
        : {}),
    };

  const breadcrumbJsonLd =
    {
      "@context":
        "https://schema.org",

      "@type":
        "BreadcrumbList",

      itemListElement: [
        {
          "@type":
            "ListItem",

          position: 1,

          name:
            "Startseite",

          ...(getSiteUrl()
            ? {
                item:
                  getSiteUrl(),
              }
            : {}),
        },

        {
          "@type":
            "ListItem",

          position: 2,

          name:
            property.title,

          ...(canonicalUrl
            ? {
                item:
                  canonicalUrl,
              }
            : {}),
        },
      ],
    };

  const jsonLd =
    JSON.stringify([
      vacationRentalJsonLd,
      breadcrumbJsonLd,
    ]).replace(
      /</g,
      "\\u003c",
    );

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl overflow-x-clip pb-14 pt-20 sm:pb-16 sm:pt-24 md:pb-24 md:pt-28">
      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html:
            jsonLd,
        }}
      />

      {/* BREADCRUMB */}

      <nav
        aria-label="Breadcrumb"
        className="px-3 pt-4 sm:px-4 sm:pt-6"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-slate-600 transition hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          <ChevronLeft
            aria-hidden="true"
            className="h-4 w-4"
          />

          Zurück zur Suche
        </Link>
      </nav>

      {/* ======================================================================
          HERO
      ====================================================================== */}

      <section
        aria-labelledby="property-title"
        className="relative mx-2 mt-2 min-w-0 overflow-hidden rounded-[1.5rem] bg-slate-900 shadow-xl ring-1 ring-black/10 sm:mx-4 sm:mt-3 sm:rounded-3xl"
      >
        <div className="relative h-[520px] min-h-[520px] sm:h-[430px] sm:min-h-0 md:h-[460px]">
          {property.images[0]
            ?.url ? (
            <Image
              src={
                property
                  .images[0]
                  .url
              }
              alt={
                property
                  .images[0]
                  .alt ||
                property.title
              }
              fill
              sizes="(max-width: 639px) calc(100vw - 16px), (max-width: 1280px) calc(100vw - 32px), 1248px"
              quality={78}
              priority
              fetchPriority="high"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-sky-100 to-slate-300" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/5 sm:from-slate-950/90 sm:via-slate-950/25" />

          <div className="absolute inset-x-0 bottom-0 flex min-w-0 flex-col gap-4 p-4 pb-5 text-white sm:gap-5 sm:p-6 md:flex-row md:items-end md:justify-between md:p-10">
            <div className="min-w-0 max-w-3xl">
              <p className="mb-2 text-xs font-medium leading-5 text-white/80 sm:text-sm">
                Ferienunterkunft an der Ostsee
              </p>

              <h1
                id="property-title"
                className="max-w-full break-words text-[clamp(1.75rem,8vw,2.25rem)] font-semibold leading-[1.08] tracking-tight drop-shadow-sm sm:text-4xl sm:leading-tight md:text-5xl"
              >
                {
                  property.title
                }
              </h1>

              {/* ============================================================
                  HERO-INFOS
                  Mobile: kompakte Icons + Tap/Hover-Tooltip
                  Desktop: bisherige ausführliche Badges
              ============================================================ */}

              <div className="mt-3 flex max-w-full flex-wrap items-center gap-2 text-sm sm:mt-4">
                {/* ---------------- MOBILE ---------------- */}

                <MobileHeroInfo
                  ariaLabel="Adresse anzeigen"
                  content={
                    displayAddress ||
                    property.location
                  }
                >
                  <MapPin
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                </MobileHeroInfo>

                <MobileHeroInfo
                  ariaLabel={`${property.maxPersons} Personen`}
                  content={`Bis zu ${property.maxPersons} Personen`}
                >
                  <Users
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  <strong className="text-xs leading-none">
                    {property.maxPersons}
                  </strong>
                </MobileHeroInfo>

                <MobileHeroInfo
                  ariaLabel={
                    property.dogsAllowed
                      ? "Hunde erlaubt"
                      : "Hunde nicht erlaubt"
                  }
                  content={
                    property.dogsAllowed
                      ? "Hunde erlaubt"
                      : "Hunde nicht erlaubt"
                  }
                >
                  <Dog
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                </MobileHeroInfo>

                <MobileHeroInfo
                  ariaLabel="Nichtraucher-Unterkunft"
                  content="Nichtraucher – Rauchen ist in dieser Unterkunft nicht gestattet"
                >
                  <NoSmokingIcon className="h-4 w-4" />
                </MobileHeroInfo>

                {property.kuschelwochenEnabled && kuschelwochenPeriods.length > 0 && (
                  <MobileHeroInfo
                    ariaLabel="Ostsee-Kuschelwochen"
                    content="Ostsee-Kuschelwochen – 7 Nächte buchen, nur 6 bezahlen oder 14 Nächte buchen, nur 12 bezahlen"
                  >
                    <HuggedHeartIcon
                      aria-hidden="true"
                      className="h-4 w-4"
                    />
                  </MobileHeroInfo>
                )}

                {activeLm && (
                  <MobileHeroInfo
                    ariaLabel="Last-Minute-Angebot"
                    content={`Last-Minute: ${getLastMinuteDescription(
                      activeLm,
                    )}`}
                    tone="rose"
                  >
                    <span className="text-[11px] font-extrabold leading-none">
                      {getLastMinuteValueLabel(
                        activeLm,
                      )}
                    </span>
                  </MobileHeroInfo>
                )}

                {/* ---------------- DESKTOP / TABLET ---------------- */}

                <span className="hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-md ring-1 ring-white/15 sm:inline-flex">
                  <MapPin
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  {displayAddress}
                </span>

                <span className="hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-md ring-1 ring-white/15 sm:inline-flex">
                  <Users
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  Bis{" "}
                  {property.maxPersons}{" "}
                  Personen
                </span>

                <span className="hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-md ring-1 ring-white/15 sm:inline-flex">
                  <Dog
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  Hunde{" "}
                  {property.dogsAllowed
                    ? "erlaubt"
                    : "nicht erlaubt"}
                </span>

                <span
                  className="hidden items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-md ring-1 ring-white/15 sm:inline-flex"
                  title="Rauchen ist in dieser Unterkunft nicht gestattet"
                >
                  <NoSmokingIcon />

                  Nichtraucher
                </span>

                {property.kuschelwochenEnabled && kuschelwochenPeriods.length > 0 && (
                  <span className="hidden sm:inline-flex">
                    <KuschelwochenHeroBadge periods={kuschelwochenPeriods} />
                  </span>
                )}

                {activeLm && (
                  <span className="hidden items-center rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold shadow-lg sm:inline-flex">
                    {getLastMinuteValueLabel(
                      activeLm,
                    )}{" "}
                    Last-Minute
                  </span>
                )}
              </div>
            </div>

            <div className="grid w-full min-w-0 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2.5 sm:flex sm:items-center sm:justify-between sm:gap-3 md:w-auto md:justify-end">
              <a
                href="#galerie"
                className="inline-flex min-h-11 min-w-0 touch-manipulation items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:px-4"
              >
                <ImagesIcon
                  aria-hidden="true"
                  className="h-4 w-4"
                />

                Alle Fotos
              </a>

              {minNightlyPrice !==
                null && (
                <div className="min-w-[112px] rounded-xl bg-slate-950/75 px-3 py-2 text-right backdrop-blur-md ring-1 ring-white/15 sm:min-w-0 sm:px-4 sm:py-2.5">
                  <span className="block text-xs text-white/70">
                    ab
                  </span>

                  <strong className="block whitespace-nowrap text-lg leading-tight sm:inline sm:text-xl">
                    {currencyFormatter.format(
                      minNightlyPrice,
                    )}
                  </strong>

                  <span className="block whitespace-nowrap text-[10px] text-white/70 sm:ml-1 sm:inline sm:text-xs">
                    / Nacht
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          ÜBERSICHT
      ====================================================================== */}

      <section
        aria-labelledby="overview-title"
        className="mx-3 mt-5 min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:mx-4 sm:mt-6 sm:p-6 md:p-7"
      >
        <h2
          id="overview-title"
          className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
        >
          Das Wichtigste auf
          einen Blick
        </h2>

        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
          {property.title} ist
          eine Ferienunterkunft
          in{" "}
          {
            property.location
          }{" "}
          für bis zu{" "}
          {
            property.maxPersons
          }{" "}
          Personen. Hier finden
          Sie Ausstattung,
          Preise,
          Verfügbarkeit, Lage
          und die direkte
          Buchungsanfrage an
          einem Ort.
        </p>

        <dl className="mt-5 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:grid-cols-3 sm:gap-3">
          <div className="min-w-0 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-100 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Kapazität
            </dt>

            <dd className="mt-1 font-semibold text-slate-900">
              Bis{" "}
              {
                property.maxPersons
              }{" "}
              Personen
            </dd>
          </div>

          <div className="min-w-0 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-100 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Haustiere
            </dt>

            <dd className="mt-1 font-semibold text-slate-900">
              Hunde{" "}
              {property.dogsAllowed
                ? "erlaubt"
                : "nicht erlaubt"}
            </dd>
          </div>

          <div className="min-w-0 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-100 min-[380px]:col-span-2 sm:col-span-1 sm:p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ausstattung
            </dt>

            <dd className="mt-1 font-semibold text-slate-900">
              {
                property
                  .amenities
                  .length
              }{" "}
              Merkmale
            </dd>
          </div>
        </dl>
      </section>

      {/* ======================================================================
          GALERIE
      ====================================================================== */}

      <section
        id="galerie"
        aria-labelledby="gallery-title"
        className="scroll-mt-24 px-3 pt-6 sm:scroll-mt-28 sm:px-4 sm:pt-8"
      >
        <h2
          id="gallery-title"
          className="sr-only"
        >
          Bildergalerie von{" "}
          {
            property.title
          }
        </h2>

        <Gallery
          images={
            property.images
          }
        />
      </section>

      {/* ======================================================================
          CONTENT + STICKY BOOKING
      ====================================================================== */}

      <div className="grid min-w-0 gap-6 px-3 py-6 sm:px-4 sm:py-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-stretch lg:gap-8">
        <div className="min-w-0 space-y-5 sm:space-y-6">
          {/* BESCHREIBUNG */}

          {property.description && (
            <section
              aria-labelledby="description-title"
              className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6 md:p-7"
            >
              <h2
                id="description-title"
                className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
              >
                Über diese Unterkunft
              </h2>

              <MarkdownContent
                content={property.description}
                className="mt-4"
              />
            </section>
          )}

          {/* AUSSTATTUNG */}

          <section
            aria-labelledby="amenities-title"
            className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6 md:p-7"
          >
            <h2
              id="amenities-title"
              className="mb-4 text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
            >
              Ausstattung
            </h2>

            <AmenitiesList
              amenities={
                property.amenities
              }
            />
          </section>

          {/* GÄSTESTIMMEN (aus dem Gästebuch) */}

          {guestVoices.entries.length > 0 && (
            <section
              aria-labelledby="guests-title"
              className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6 md:p-7"
            >
              <div className="mb-4 flex min-w-0 items-baseline justify-between gap-3">
                <h2
                  id="guests-title"
                  className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
                >
                  Das sagen unsere Gäste
                </h2>
                <span className="shrink-0 text-xs text-slate-500">
                  {guestVoices.total} {guestVoices.total === 1 ? "Eintrag" : "Einträge"} im Gästebuch
                </span>
              </div>

              <div className="grid gap-4">
                {guestVoices.entries.map((entry) => (
                  <figure key={entry.id} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <blockquote className="line-clamp-6 whitespace-pre-line text-sm leading-6 text-slate-700">
                      {entry.text}
                    </blockquote>
                    <figcaption className="mt-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{entry.name}</span>
                      {" · "}
                      <time dateTime={entry.date}>{formatGuestbookDate(entry.date)}</time>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <Link
                href="/gaestebuch"
                className="mt-4 inline-flex text-sm font-medium text-[#8a6a2a] underline-offset-2 hover:underline"
              >
                Alle Einträge im Gästebuch lesen
              </Link>
            </section>
          )}

          {/* PREISE */}

          <section
            aria-labelledby="prices-title"
            className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6 md:p-7"
          >
            <div className="mb-4 flex min-w-0 items-center justify-between gap-3 sm:gap-4">
              <h2
                id="prices-title"
                className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
              >
                Preise pro Nacht
              </h2>

              <CalendarDays
                aria-hidden="true"
                className="h-5 w-5 text-slate-500"
              />
            </div>

            <PropertyPricePeriods
              pricePeriods={
                publicPricePeriods
              }
            />
          </section>

          {/* NEBENKOSTEN */}

          <section
            aria-labelledby="fees-title"
            className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-6 md:p-7"
          >
            <div className="mb-4 flex min-w-0 items-center justify-between gap-3 sm:gap-4">
              <h2
                id="fees-title"
                className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
              >
                Nebenkosten
              </h2>

              <Euro
                aria-hidden="true"
                className="h-5 w-5 text-slate-500"
              />
            </div>

            {fees.length === 0 ? (
              <p className="text-sm text-slate-600">
                Keine zusätzlichen
                Nebenkosten
                hinterlegt.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {fees.map(
                  (fee) => (
                    <li
                      key={
                        fee.id
                      }
                      className="flex min-w-0 items-start justify-between gap-3 py-3 sm:gap-5"
                    >
                      <span className="min-w-0 break-words text-slate-700">
                        {
                          fee.name
                        }

                        <span className="ml-1 text-slate-500">
                          {fee.isDaily
                            ? "(pro Nacht)"
                            : "(einmalig)"}
                        </span>
                      </span>

                      <strong className="whitespace-nowrap text-slate-950">
                        {currencyFormatter.format(
                          fee.price,
                        )}
                      </strong>
                    </li>
                  ),
                )}
              </ul>
            )}

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Alle Preise
              inklusive
              gesetzlicher
              Mehrwertsteuer.
              Änderungen bleiben
              vorbehalten.
            </p>
          </section>

          {/* LAGE */}

          <section
            aria-labelledby="location-title"
            className="overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:p-7"
          >
            <div className="mb-4">
              <h2
                id="location-title"
                className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
              >
                Lage & Umgebung
              </h2>

              {displayAddress ? (
                <p className="mt-1 flex min-w-0 items-start gap-1.5 text-sm font-medium leading-5 text-slate-700">
                  <MapPin className="h-4 w-4 shrink-0 text-sky-600" />

                  <span className="min-w-0 break-words">{displayAddress}</span>
                </p>
              ) : (
                <p className="mt-1 text-sm text-slate-600">
                  Die Karte zeigt die hinterlegte Lage der Unterkunft.
                </p>
              )}
            </div>

            <GoogleMapEmbed
              query={
                displayAddress ||
                property.location
              }
              title={`Lage von ${property.title} auf Google Maps`}
              height={360}
            />
          </section>
        </div>

        {/* ====================================================================
            STICKY SIDEBAR
        ==================================================================== */}

        <StickyBookingSidebar
          topOffset={112}
          before={
            <section
              aria-labelledby="availability-title"
              className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-lg ring-1 ring-black/5 sm:p-6"
            >
              <div className="flex min-w-0 items-start justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <h2
                    id="availability-title"
                    className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
                  >
                    Verfügbarkeit
                  </h2>

                  {minNightlyPrice !==
                    null && (
                    <p className="mt-1 text-sm text-slate-600">
                      Ab{" "}

                      <strong className="text-slate-950">
                        {currencyFormatter.format(
                          minNightlyPrice,
                        )}
                      </strong>{" "}

                      pro Nacht
                    </p>
                  )}
                </div>

                {/* LM BADGE */}

                {activeLm && (
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-100">
                    {getLastMinuteValueLabel(
                      activeLm,
                    )}
                  </span>
                )}
              </div>

              {/* LM BESCHREIBUNG */}

              {activeLm && (
                <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-800 ring-1 ring-rose-100">
                  Last-Minute-Angebot:{" "}

                  <strong>
                    {getLastMinuteDescription(
                      activeLm,
                    )}
                  </strong>{" "}

                  vom{" "}

                  {dateFormatter.format(
                    new Date(
                      activeLm.startDate,
                    ),
                  )}{" "}

                  bis{" "}

                  {dateFormatter.format(
                    new Date(
                      activeLm.endDate,
                    ),
                  )}
                  .
                </p>
              )}

              <div className="mt-5 min-w-0 max-w-full overflow-x-auto overscroll-x-contain pb-1">
                <BookingCalendar
                  propertyId={
                    property.id
                  }
                  compact
                />
              </div>

              {/* No public iCal link: the export is only meant for booking portals
                  and is handed out from the admin area. */}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-full bg-red-500" aria-hidden="true" />
                  Belegt
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-full bg-[linear-gradient(135deg,#eef2f6_50%,#ef4444_50%)]" aria-hidden="true" />
                  Wechseltag – An- oder Abreise möglich
                </span>
              </div>
            </section>
          }
        >
          {/* BUCHUNGSBOX */}

          <section
            aria-labelledby="booking-title"
            className="min-w-0 overflow-hidden rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5 sm:p-6"
          >
            <h2
              id="booking-title"
              className="text-lg font-semibold leading-tight text-slate-950 sm:text-xl"
            >
              Info oder Buchung
              anfragen
            </h2>

            <p className="mb-4 mt-1 text-sm leading-6 text-slate-600">
              Wählen Sie im
              Formular, ob Sie
              Informationen
              wünschen oder eine
              Buchungsanfrage
              senden möchten.
            </p>

            <div className="min-w-0 max-w-full overflow-hidden [&_*]:min-w-0 [&_button]:max-w-full [&_input]:w-full [&_select]:w-full [&_textarea]:w-full">
              <BookingBox
                propertyId={
                  property.id
                }
              />
            </div>
          </section>
        </StickyBookingSidebar>
      </div>
    </main>
  );
}