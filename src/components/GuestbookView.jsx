import Link from "next/link";
import { Quote } from "lucide-react";
import { formatGuestbookDate } from "@/lib/guestbook";

export function GuestbookEntry({ entry, showProperty = true }) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <Quote aria-hidden="true" className="h-6 w-6 text-[#c99a43]" />
      <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{entry.text}</p>
      <footer className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-slate-100 pt-4 text-sm">
        <span className="font-semibold text-slate-950">{entry.name}</span>
        <span className="text-slate-400">·</span>
        <time dateTime={entry.date} className="text-slate-500">{formatGuestbookDate(entry.date)}</time>
        {showProperty && entry.property && (
          <>
            <span className="text-slate-400">·</span>
            {entry.slug ? (
              <Link href={`/unterkuenfte/${encodeURIComponent(entry.slug)}`} className="font-medium text-[#8a6a2a] underline-offset-2 hover:underline">
                {entry.property}
              </Link>
            ) : (
              <span className="text-slate-500">{entry.property}</span>
            )}
          </>
        )}
      </footer>
    </article>
  );
}

function pageHref(page) {
  return page <= 1 ? "/gaestebuch" : `/gaestebuch/seite/${page}`;
}

/** Compact pager: 1 … 4 5 [6] 7 8 … 87 */
function pageNumbers(page, pages) {
  const set = new Set([1, pages, page - 2, page - 1, page, page + 1, page + 2]);
  const list = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  list.forEach((n, i) => {
    if (i && n - list[i - 1] > 1) out.push(null);
    out.push(n);
  });
  return out;
}

export default function GuestbookView({ entries, page, pages, total, years }) {
  return (
    <main className="min-h-screen bg-[#f7fafc]">
      <section className="bg-[#07131f] px-4 pb-20 pt-28 text-white sm:px-6 lg:px-8 lg:pb-24 lg:pt-32">
        <div className="mx-auto max-w-5xl">
          <span className="inline-flex rounded-full bg-[#f4d59d] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#07131f]">
            Gästebuch · {total.toLocaleString("de-DE")} Einträge
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Gästebuch: Erfahrungen mit unseren Ferienhäusern an der Ostsee
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
            Seit {years.from} schreiben unsere Gäste über ihren Urlaub in Schönberger Strand, Kalifornien, Brasilien,
            Holm und Umgebung – über Ferienhäuser und Ferienwohnungen, Urlaub mit Hund und die persönliche Betreuung
            durch Urlaub Gosch.
          </p>
          {page > 1 && <p className="mt-4 text-sm text-white/50">Seite {page} von {pages}</p>}
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-5xl gap-5">
          {entries.map((entry) => <GuestbookEntry key={entry.id} entry={entry} />)}
        </div>

        {pages > 1 && (
          <nav aria-label="Gästebuch-Seiten" className="mx-auto mt-10 flex max-w-5xl flex-wrap items-center justify-center gap-2 text-sm">
            {page > 1 && (
              <Link href={pageHref(page - 1)} rel="prev" className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:border-slate-300">
                ← Neuere
              </Link>
            )}
            {pageNumbers(page, pages).map((n, i) =>
              n === null ? (
                <span key={`gap-${i}`} className="px-1 text-slate-400">…</span>
              ) : n === page ? (
                <span key={n} aria-current="page" className="rounded-full bg-[#07131f] px-3.5 py-2 font-semibold text-white">{n}</span>
              ) : (
                <Link key={n} href={pageHref(n)} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-slate-700 hover:border-slate-300">{n}</Link>
              )
            )}
            {page < pages && (
              <Link href={pageHref(page + 1)} rel="next" className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 hover:border-slate-300">
                Ältere →
              </Link>
            )}
          </nav>
        )}

        <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-5 text-slate-500">
          Die Einträge stammen aus dem Gästebuch unserer bisherigen Website und wurden von den Gästen selbst verfasst.
          Zum Schutz der Privatsphäre zeigen wir nur Vornamen und den Anfangsbuchstaben des Nachnamens. Möchten Sie,
          dass Ihr Eintrag entfernt wird? Eine kurze Nachricht an{" "}
          <a href="mailto:info@urlaub-gosch.de" className="underline underline-offset-2">info@urlaub-gosch.de</a> genügt.
        </p>
      </section>
    </main>
  );
}
