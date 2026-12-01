import { notFound } from "next/navigation";
import GuestbookView from "@/components/GuestbookView";
import { GUESTBOOK_PAGE_SIZE, guestbookCount, guestbookPage, guestbookYears } from "@/lib/guestbook";
import { guestbookJsonLd, guestbookMetadata } from "../../shared";

function pageCount() {
  return Math.max(1, Math.ceil(guestbookCount() / GUESTBOOK_PAGE_SIZE));
}

function readPage(value) {
  const page = /^\d{1,4}$/.test(String(value)) ? Number(value) : NaN;
  return Number.isInteger(page) && page >= 1 && page <= pageCount() ? page : null;
}

// Only the pages that exist; anything else is a real 404 (not a streamed "not found").
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: pageCount() - 1 }, (_, i) => ({ seite: String(i + 2) }));
}

export async function generateMetadata({ params }) {
  const page = readPage((await params).seite);
  return page ? guestbookMetadata(page) : { robots: { index: false } };
}

export default async function GuestbookSubPage({ params }) {
  const page = readPage((await params).seite);
  if (!page) notFound();
  const data = guestbookPage(page);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guestbookJsonLd(data, guestbookCount()) }} />
      <GuestbookView {...data} years={guestbookYears()} />
    </>
  );
}
