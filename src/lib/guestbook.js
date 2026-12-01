import entries from "@/data/guestbook.json";

/**
 * Guest book entries taken over from the previous website (2009–2026).
 *
 * Data protection: only what guests published there themselves, reduced to
 * first name + initial of the surname; no e-mail addresses, no IP addresses,
 * spam removed. Kept as a file in the code, not in the database. An entry is
 * removed on request by deleting it from src/data/guestbook.json.
 *
 * Server only: the full list never reaches the browser, pages get just the
 * entries they show.
 */

export const GUESTBOOK_PAGE_SIZE = 20;

/** Newest first; each: { id, name, date: "YYYY-MM-DD", property, slug, text } */
const ALL = entries;

export function guestbookCount() {
  return ALL.length;
}

export function guestbookPage(page = 1) {
  const pages = Math.max(1, Math.ceil(ALL.length / GUESTBOOK_PAGE_SIZE));
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), pages);
  const start = (current - 1) * GUESTBOOK_PAGE_SIZE;
  return { entries: ALL.slice(start, start + GUESTBOOK_PAGE_SIZE), page: current, pages, total: ALL.length };
}

/** Latest entries written about one accommodation. */
export function guestbookForProperty(slug, limit = 3) {
  const all = ALL.filter((entry) => entry.slug === slug);
  return { entries: all.slice(0, limit), total: all.length };
}

export function guestbookYears() {
  const years = ALL.map((entry) => Number(entry.date.slice(0, 4)));
  return { from: Math.min(...years), to: Math.max(...years) };
}

const DATE = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });

export function formatGuestbookDate(date) {
  const value = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(+value) ? "" : DATE.format(value);
}
