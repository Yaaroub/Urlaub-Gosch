// src/app/regionen/[slug]/page.jsx

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Dog, MapPin, Users } from "lucide-react";

import prisma from "@/lib/db";
import { activities } from "@/lib/activities";
import { getActivityGroup } from "@/lib/activity-groups";
import { haversineKm } from "@/lib/geo";
import { inspirationArticles } from "@/lib/inspiration";
import { regionDetails } from "@/lib/region-details";
import { regions } from "@/lib/regions";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.urlaub-gosch.de"
)
  .trim()
  .replace(/\/+$/, "");

export const revalidate = 3600;

export function generateStaticParams() {
  return regions.map((region) => ({ slug: region.slug }));
}

function findRegion(slug) {
  const region = regions.find((item) => item.slug === slug);
  if (!region) return null;
  return { ...region, ...(regionDetails[slug] || {}) };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const region = findRegion(slug);

  if (!region) {
    return { title: "Region nicht gefunden", robots: { index: false, follow: false } };
  }

  const image = region.heroImage || region.image;

  return {
    title: `${region.seoTitle} | Urlaub Gosch`,
    description: region.seoDescription,
    keywords: region.keywords,
    alternates: { canonical: `/regionen/${region.slug}` },
    openGraph: {
      title: region.seoTitle,
      description: region.seoDescription,
      url: `/regionen/${region.slug}`,
      siteName: "Urlaub Gosch",
      locale: "de_DE",
      type: "website",
      images: image ? [{ url: image, alt: region.heroAlt || region.title }] : [],
    },
  };
}

/* ---------------------------------------------------------------- data */

const placeOf = (location = "") => String(location).replace(/^\d{5}\s*/, "").trim();

async function loadProperties(region) {
  let rows = [];
  try {
    rows = await prisma.property.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        location: true,
        maxPersons: true,
        dogsAllowed: true,
        lat: true,
        lng: true,
        images: { orderBy: { sort: "asc" }, take: 1, select: { url: true, alt: true } },
      },
    });
  } catch {
    return { inRegion: [], total: 0, nearby: false };
  }

  const places = new Set(region.propertyPlaces || []);
  const inRegion = rows.filter((property) => places.has(placeOf(property.location)));

  if (inRegion.length) {
    return { inRegion: inRegion.slice(0, 6), total: inRegion.length, nearby: false };
  }

  // No own accommodation in this region: show the closest ones instead.
  const { lat, lng } = region.center || {};
  const closest = rows
    .filter((property) => Number.isFinite(property.lat) && Number.isFinite(property.lng))
    .map((property) => ({ ...property, distance: haversineKm(lat, lng, property.lat, property.lng) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

  return { inRegion: closest, total: closest.length, nearby: true };
}

function nearbyActivities(region, limit = 6) {
  const { lat, lng } = region.center || {};
  if (!Number.isFinite(lat)) return [];

  return activities
    .filter((activity) => activity.slug && Number.isFinite(Number(activity.lat)) && Number.isFinite(Number(activity.lng)))
    .filter((activity) => getActivityGroup(activity) !== "Service")
    .map((activity) => ({
      ...activity,
      distance: haversineKm(lat, lng, Number(activity.lat), Number(activity.lng)),
    }))
    .filter((activity) => activity.distance <= 25)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

function relatedArticles(region, limit = 3) {
  // Hand-picked articles (with sharp photos) first, then matches by place.
  const picked = (region.articleSlugs || [])
    .map((slug) => inspirationArticles.find((article) => article.slug === slug))
    .filter(Boolean);
  if (picked.length >= limit) return picked.slice(0, limit);

  const places = new Set(region.articlePlaces || []);
  const pickedSlugs = new Set(picked.map((article) => article.slug));
  return picked.concat(inspirationArticles
    .filter((article) => !pickedSlugs.has(article.slug))
    .filter((article) => article.places?.some((place) => places.has(place)))
    .sort((a, b) => Number(Boolean(b.heroImage)) - Number(Boolean(a.heroImage))))
    .slice(0, limit);
}

const formatKm = (km) => (km < 1 ? "unter 1 km" : `ca. ${Math.round(km)} km`);

/* ---------------------------------------------------------------- page */

export default async function RegionDetailPage({ params }) {
  const { slug } = await params;
  const region = findRegion(slug);
  if (!region) notFound();

  const [{ inRegion: properties, total, nearby }, trips, articles] = await Promise.all([
    loadProperties(region),
    nearbyActivities(region),
    relatedArticles(region),
  ]);

  const otherRegions = regions.filter((item) => item.slug !== region.slug);

  // 1 large + 4 small images fill the grid exactly; fewer images get an even row.
  const allImages = region.gallery || [];
  const gallery =
    allImages.length >= 5
      ? { featured: true, images: allImages.slice(0, 5) }
      : { featured: false, images: allImages.slice(0, 3) };
  const url = `${SITE_URL}/regionen/${region.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      "@id": `${url}#destination`,
      name: region.title,
      description: region.description,
      url,
      image: `${SITE_URL}${region.heroImage || region.image}`,
      geo: region.center
        ? { "@type": "GeoCoordinates", latitude: region.center.lat, longitude: region.center.lng }
        : undefined,
      containedInPlace: { "@type": "AdministrativeArea", name: "Schleswig-Holstein" },
      touristType: ["Familien", "Strandurlauber", "Radfahrer", "Naturliebhaber"],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Inspiration", item: `${SITE_URL}/inspiration` },
        { "@type": "ListItem", position: 3, name: region.title, item: url },
      ],
    },
    ...(region.faqs?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: region.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="bg-[#f6f8fb] text-slate-950">
        {/* Hero */}
        <section className="px-4 pb-12 pt-28 sm:px-6 lg:px-8 lg:pt-32">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#07131f] shadow-[0_30px_90px_rgba(15,23,42,0.18)]">
            <Image
              src={region.heroImage || region.image}
              alt={region.heroAlt || region.title}
              fill
              priority
              sizes="(min-width: 1280px) 1280px, 100vw"
              quality={85}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07131f]/90 via-[#07131f]/55 to-[#07131f]/10" />

            <div className="relative flex min-h-[420px] flex-col justify-end px-6 py-10 sm:min-h-[480px] sm:px-10 lg:min-h-[540px] lg:px-14 lg:py-14">
              <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-white/60">
                <Link href="/" className="hover:text-white">Startseite</Link>
                <span aria-hidden="true">/</span>
                <Link href="/inspiration" className="hover:text-white">Inspiration</Link>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-white/90">{region.title}</span>
              </nav>

              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#f4d59d] backdrop-blur">
                <MapPin className="h-3.5 w-3.5" />
                {region.badge || "Ostsee Region"}
              </p>

              <h1 className="mt-5 max-w-3xl text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-white">
                {region.title}
                <span className="block font-serif text-[0.55em] font-normal italic leading-tight tracking-[-0.03em] text-[#f4d59d]">
                  {region.shortDescription}
                </span>
              </h1>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#unterkuenfte"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f4d59d] px-6 py-3.5 text-sm font-bold text-[#07131f] transition hover:bg-[#f7dfb3]"
                >
                  {nearby ? "Unterkünfte in der Nähe" : "Unterkünfte ansehen"}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#ausflugsziele"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
                >
                  Ausflugsziele
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Intro + highlights */}
        <section className="px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <Label>{region.title} entdecken</Label>
              <h2 className="mt-4 text-2xl font-semibold leading-snug tracking-[-0.04em] sm:text-3xl lg:text-4xl lg:leading-tight">
                {region.description}
              </h2>
              <div className="mt-6 space-y-5 text-base leading-8 text-slate-600">
                {(region.intro || []).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            {region.highlights?.length ? (
              <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)] sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b9893f]">Highlights</p>
                <ul className="mt-5 space-y-4">
                  {region.highlights.map((item) => (
                    <li key={item.title} className="flex gap-3">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#fff4df] text-[#9a6b25]">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span className="text-sm leading-6 text-slate-600">
                        <strong className="font-semibold text-slate-950">{item.title}</strong>
                        {" – "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>

        {/* Gallery */}
        {region.gallery?.length ? (
          <section aria-label={`Bilder ${region.title}`} className="px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
            <div
              className={`mx-auto grid max-w-7xl auto-rows-[180px] gap-3 sm:auto-rows-[220px] ${
                gallery.featured ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-3"
              }`}
            >
              {gallery.images.map((image, index) => (
                <figure
                  key={image.src}
                  className={`relative overflow-hidden rounded-[1.5rem] bg-slate-200 ${
                    gallery.featured && index === 0 ? "col-span-2 row-span-2" : ""
                  }`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes={
                      gallery.featured
                        ? index === 0
                          ? "(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
                          : "(min-width: 1280px) 320px, (min-width: 1024px) 25vw, 50vw"
                        : "(min-width: 1280px) 420px, (min-width: 640px) 33vw, 100vw"
                    }
                    quality={85}
                    className="object-cover"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-8 text-xs font-semibold text-white">
                    {image.alt}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {/* Accommodation */}
        <section id="unterkuenfte" className="scroll-mt-28 bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Label>{nearby ? "Für Ihren Ausflug" : "Ferienunterkünfte"}</Label>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                  {nearby
                    ? `Unsere nächstgelegenen Unterkünfte`
                    : `${total} Ferienhäuser & Wohnungen ${region.inName || `in ${region.title}`}`}
                </h2>
                {nearby ? (
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                    {region.inName ? region.inName.charAt(0).toUpperCase() + region.inName.slice(1) : `In ${region.title}`} vermitteln wir keine eigenen Unterkünfte. Von diesen Ferienhäusern
                    aus ist ein Tagesausflug dorthin gut machbar.
                  </p>
                ) : null}
              </div>
              <Link
                href="/#unterkuenfte"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 hover:text-[#9a6b25]"
              >
                Alle Unterkünfte
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {properties.length ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((property) => (
                  <Link
                    key={property.id}
                    href={`/unterkuenfte/${encodeURIComponent(property.slug)}`}
                    className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_14px_45px_rgba(15,23,42,0.06)] transition-colors duration-200 hover:border-[#dec38e]"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100">
                      {property.images?.[0]?.url ? (
                        <Image
                          src={property.images[0].url}
                          alt={property.images[0].alt || property.title}
                          fill
                          sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          quality={85}
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="p-5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b25]">
                        <MapPin className="h-3.5 w-3.5" />
                        {placeOf(property.location)}
                        {nearby && property.distance ? ` · ${formatKm(property.distance)} entfernt` : ""}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-slate-950">
                        {property.title}
                      </h3>
                      <p className="mt-3 flex items-center gap-4 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-4 w-4" />
                          bis {property.maxPersons} Personen
                        </span>
                        {property.dogsAllowed ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Dog className="h-4 w-4" />
                            Hund erlaubt
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-8 text-sm text-slate-500">Die Unterkünfte werden gerade geladen – schauen Sie gern auf der Startseite vorbei.</p>
            )}

            {!nearby && region.propertyPlaces?.length ? (
              <div className="mt-8 flex flex-wrap gap-2">
                {region.propertyPlaces.map((place) => (
                  <Link
                    key={place}
                    href={`/?location=${encodeURIComponent(place)}#unterkuenfte`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ead7b4] bg-[#fffaf1] px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-[#fff4df]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#b9893f]" />
                    Unterkünfte in {place}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Trips */}
        {trips.length ? (
          <section id="ausflugsziele" className="scroll-mt-28 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <Label>Ausflugsziele</Label>
                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                    Erleben {region.inName || `in und um ${region.title}`}
                  </h2>
                </div>
                <Link
                  href="/aktivitaeten"
                  className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 hover:text-[#9a6b25]"
                >
                  Alle Aktivitäten
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {trips.map((activity) => (
                  <Link
                    key={activity.slug}
                    href={`/aktivitaeten/${activity.slug}`}
                    className="group rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-200 hover:border-[#dec38e]"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b25]">
                      {getActivityGroup(activity)} · {formatKm(activity.distance)}
                    </p>
                    <h3 className="mt-2 font-semibold tracking-[-0.02em] text-slate-950">{activity.title}</h3>
                    {activity.shortDescription ? (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{activity.shortDescription}</p>
                    ) : null}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <span id="ausflugsziele" />
        )}

        {/* Articles */}
        {articles.length ? (
          <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-7xl">
              <Label>Tipps & Inspiration</Label>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">Mehr über {region.title}</h2>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {articles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/inspiration/${article.slug}`}
                    className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition-colors duration-200 hover:border-[#dec38e]"
                  >
                    <div className="relative aspect-[16/10] bg-[#07131f]">
                      {article.heroImage ? (
                        <Image
                          src={article.heroImage}
                          alt={article.imageAlt || article.shortTitle}
                          fill
                          sizes="(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw"
                          quality={85}
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9a6b25]">{article.category}</p>
                      <h3 className="mt-2 font-semibold leading-snug tracking-[-0.02em] text-slate-950">{article.shortTitle}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{article.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ */}
        {region.faqs?.length ? (
          <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
              <div>
                <Label>Häufige Fragen</Label>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">Gut zu wissen</h2>
              </div>
              <div className="space-y-3">
                {region.faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-2xl border border-slate-200 bg-white px-5 open:shadow-[0_18px_55px_rgba(15,23,42,0.06)] sm:px-6"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold text-slate-950 marker:hidden">
                      {faq.question}
                      <span className="text-xl leading-none text-[#9a6b25] transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="border-t border-slate-200 pb-5 pt-4 text-sm leading-7 text-slate-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Other regions */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-[#07131f] p-7 text-white sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#f4d59d]">Weitere Regionen</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {otherRegions.map((item) => (
                <Link
                  key={item.slug}
                  href={`/regionen/${item.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:bg-white/10"
                >
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-white/55">{item.badge}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function Label({ children }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#b9893f]">{children}</p>;
}
