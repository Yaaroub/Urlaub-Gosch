/**
 * Ticket numbers shown to guests and in the admin area:
 *
 *   BA-00016-0112   BA = Buchungsanfrage, IA = Informationsanfrage, KA = Kontaktanfrage
 *      │     └──── day + month the request came in (Europe/Berlin), "0112" = 1 December
 *      └────────── running number, at least 5 digits
 *
 * The running number is the id the request already has in the database, so no
 * extra column or migration is needed and the same number can be computed
 * anywhere (API, mails, admin list). It contains no personal data.
 */
export const TICKET_KINDS = {
  BA: "Buchungsanfrage",
  IA: "Informationsanfrage",
  KA: "Kontaktanfrage",
};

/** "booking" / "info" from the booking form → "BA" / "IA". */
export function bookingTicketKind(requestType) {
  return requestType === "booking" ? "BA" : "IA";
}

/** Kind of a stored booking request, read from its "Art: …" line. */
export function storedRequestKind(message) {
  return /^Art:\s*Informationsanfrage/m.test(String(message || "")) ? "IA" : "BA";
}

function berlinDayMonth(date) {
  const value = date instanceof Date ? date : new Date(date ?? Date.now());
  const safe = Number.isNaN(+value) ? new Date() : value;
  const parts = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }).formatToParts(safe);
  const get = (type) => parts.find((part) => part.type === type)?.value || "00";
  return `${get("day")}${get("month")}`;
}

export function ticketNumber({ kind, id, createdAt } = {}) {
  const n = Number(id);
  if (!Object.hasOwn(TICKET_KINDS, kind) || !Number.isSafeInteger(n) || n <= 0) return null;
  return `${kind}-${String(n).padStart(5, "0")}-${berlinDayMonth(createdAt)}`;
}

export function isTicketNumber(value) {
  return typeof value === "string" && /^(BA|IA|KA)-\d{5,9}-\d{4}$/.test(value);
}

/**
 * Reads a ticket number typed by a person ("IA-00016-0112", "ia 16", "BA00016")
 * and returns { kind, id }, or null. Also accepts the short-lived earlier
 * format "UG-2026-00016" that was sent out before the switch.
 */
export function parseTicketNumber(value) {
  const text = String(value ?? "").trim();
  const current = text.match(/^(ba|ia|ka)[\s-]*(\d{1,9})(?:[\s-]*\d{4})?$/i);
  if (current) {
    const id = Number(current[2]);
    return id > 0 ? { kind: current[1].toUpperCase(), id } : null;
  }
  const legacy = text.match(/^ug[\s-]*\d{4}[\s-]*(\d{1,9})$/i);
  if (legacy) {
    const id = Number(legacy[1]);
    return id > 0 ? { kind: null, id } : null;
  }
  return null;
}
