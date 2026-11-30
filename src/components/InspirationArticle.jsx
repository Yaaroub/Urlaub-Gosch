import Image from "next/image";
import Link from "next/link";
import { Check, ExternalLink, Plus } from "lucide-react";
import InspirationCard from "./InspirationCard";
import { getLocalImageWidth } from "@/lib/image-dimensions";

// Photos at least this wide are sharp enough to be shown across the article width.
const WIDE_IMAGE_MIN_WIDTH = 1200;

/**
 * Splits the extra photos into up to two wide images placed between sections
 * (breaks up long text) and the rest for the gallery at the end.
 */
function splitArticleImages(article) {
  const extra = (article.images || []).slice(1);
  const sectionCount = article.sections?.length || 0;
  // A wide image only goes after section 1 and 3, and only if text follows it.
  const slots = [0, 2].filter((index) => index < sectionCount - 1);
  const wide = [];
  const gallery = [];
  for (const image of extra) {
    if (wide.length < slots.length && (getLocalImageWidth(image) || 0) >= WIDE_IMAGE_MIN_WIDTH) wide.push(image);
    else gallery.push(image);
  }
  const inlineAfter = new Map(slots.slice(0, wide.length).map((slot, i) => [slot, wide[i]]));
  return { inlineAfter, gallery };
}

function WideFigure({ src, alt }) {
  return (
    <figure className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-slate-100">
      <Image
        src={src}
        alt={alt}
        fill
        quality={85}
        sizes="(min-width: 1280px) 820px, (min-width: 1024px) 60vw, 100vw"
        className="object-cover"
      />
    </figure>
  );
}

function SourceLinks({ article }) {
  if (!article.officialSources?.length && !article.freshnessNote) return null;

  return (
    <aside className="mt-12 border-t border-slate-200 pt-8" aria-labelledby="sources-heading">
      <h2 id="sources-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-[#b9893f]">
        Quellen & weiterführende Links
      </h2>
      {article.freshnessNote && (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">{article.freshnessNote}</p>
      )}
      {!!article.officialSources?.length && (
        <ul className="mt-4 space-y-2">
          {article.officialSources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-800 underline decoration-[#e8c375] decoration-1 underline-offset-4 transition-colors hover:text-[#9a6b25]"
              >
                {source.label}
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-[#b9893f]" strokeWidth={2} />
                <span className="sr-only">(öffnet in neuem Tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default function InspirationArticle({ article, related = [] }) {
  const hero = article.heroImage || article.images?.[0] || null;
  const { inlineAfter, gallery } = splitArticleImages(article);

  return (
    <main className="min-h-screen bg-[#f7fafc] text-slate-950">
      <section className="bg-[#07131f] px-4 pb-12 pt-28 text-white sm:px-6 lg:px-8 lg:pb-16 lg:pt-32">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/60">
            <Link href="/" className="hover:text-white">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/inspiration" className="hover:text-white">Inspiration</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/90">{article.shortTitle}</span>
          </nav>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1fr_0.82fr] lg:gap-14">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#f4d59d] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.17em] text-[#07131f]">
                  {article.category}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.17em] text-white/80">
                  {article.kicker}
                </span>
              </div>

              <h1 className="mt-5 max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.04]">
                {article.title}
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
                {article.summary}
              </p>
            </div>

            {hero && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-black/20">
                <Image
                  src={hero}
                  alt={article.imageAlt || article.shortTitle}
                  fill
                  priority
                  quality={85}
                  sizes="(min-width: 1280px) 540px, (min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-8 lg:py-16">
        <article className="min-w-0 rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] sm:p-8 lg:p-10">
          <section className="rounded-[1.6rem] bg-[#f4d59d]/45 p-5 sm:p-6" aria-labelledby="quick-answer">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#75591f]">Kurz gesagt</p>
            <h2 id="quick-answer" className="sr-only">Kurzantwort</h2>
            <p className="mt-2 text-lg font-semibold leading-7 text-[#07131f]">{article.llmSummary}</p>
          </section>

          {!!article.facts?.length && (
            <section className="mt-10" aria-labelledby="facts-heading">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6b25]">Orientierung</p>
              <h2 id="facts-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Auf einen Blick</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {article.facts.map((fact) => (
                  <li key={fact} className="flex gap-3 rounded-2xl border border-slate-200 bg-[#f7fafc] px-4 py-4 text-sm font-medium leading-6 text-slate-700">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[#b9893f]" strokeWidth={2.5} /><span>{fact}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-12 space-y-12">
            {article.sections?.map((section, index) => (
              <div key={section.heading} className="space-y-12">
              <section>
                <p aria-hidden="true" className="text-sm font-semibold tabular-nums tracking-[0.18em] text-[#b9893f]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{section.heading}</h2>
                <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-8">
                  {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                {!!section.items?.length && (
                  <ul className="mt-6 space-y-3 rounded-[1.5rem] border border-[#ecdcb8] bg-[#fbf6ea] p-5 sm:p-6">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3 text-[15px] leading-7 text-slate-700 sm:text-base">
                        <span aria-hidden="true" className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c99a43]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              {inlineAfter.has(index) && (
                <WideFigure src={inlineAfter.get(index)} alt={`${article.shortTitle} – Eindruck`} />
              )}
              </div>
            ))}
          </div>

          {gallery.length > 0 && (
            <section className="mt-12" aria-labelledby="gallery-heading">
              <h2 id="gallery-heading" className="text-2xl font-bold tracking-tight text-slate-950">Eindrücke</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {gallery.map((image, index) => (
                  <div
                    key={image}
                    // With an odd number of photos the first one spans both columns, so no gap is left.
                    className={`relative overflow-hidden rounded-[1.5rem] bg-slate-100 ${
                      gallery.length % 2 === 1 && index === 0 ? "aspect-[16/9] sm:col-span-2" : "aspect-[4/3]"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${article.shortTitle} – Eindruck ${index + 2}`}
                      fill
                      quality={85}
                      sizes={
                        gallery.length % 2 === 1 && index === 0
                          ? "(min-width: 1280px) 820px, (min-width: 1024px) 60vw, 100vw"
                          : "(min-width: 1280px) 400px, (min-width: 640px) 40vw, 100vw"
                      }
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {!!article.faq?.length && (
            <section className="mt-12" aria-labelledby="faq-heading">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6b25]">Häufige Fragen</p>
              <h2 id="faq-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Gut zu wissen</h2>
              <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white">
                {article.faq.map((item) => (
                  <details key={item.q} className="group p-5 sm:p-6">
                    <summary className="cursor-pointer list-none font-bold text-slate-950 marker:hidden">
                      <span className="flex items-center justify-between gap-4">
                        {item.q}<Plus aria-hidden="true" className="h-5 w-5 shrink-0 text-[#b9893f] transition-transform duration-200 group-open:rotate-45" strokeWidth={1.75} />
                      </span>
                    </summary>
                    <p className="mt-3 pr-8 text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <SourceLinks article={article} />
        </article>

        {/* Not sticky on purpose: a sticky sidebar is bound to the article height and
            jumped every time a question below was opened or closed. */}
        <aside className="space-y-5 lg:self-start">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6b25]">Thema</p>
            <p className="mt-2 text-lg font-bold text-slate-950">{article.category}</p>
            {!!article.places?.length && (
              <div className="mt-4 flex flex-wrap gap-2">
                {article.places.slice(0, 5).map((place) => (
                  <span key={place} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{place}</span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[2rem] bg-[#07131f] p-6 text-white shadow-lg shadow-slate-900/10">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f4d59d]">Passende Unterkunft</p>
            <p className="mt-3 text-xl font-bold tracking-tight">Ostseeurlaub direkt weiterplanen</p>
            <p className="mt-2 text-sm leading-6 text-white/65">Finde Ferienhäuser und Ferienwohnungen für deinen Aufenthalt.</p>
            <Link href="/angebote" className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#f4d59d] px-5 py-3 text-sm font-bold text-[#07131f] transition hover:bg-white">
              Unterkünfte ansehen
            </Link>
          </div>
        </aside>
      </div>

      {!!related.length && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
          <div className="mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9a6b25]">Weiter entdecken</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Das könnte dich auch interessieren</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => <InspirationCard key={item.slug} article={item} />)}
          </div>
        </section>
      )}
    </main>
  );
}
