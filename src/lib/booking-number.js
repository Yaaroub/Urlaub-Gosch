/**
 * Booking number shown to guests and in the admin area, e.g. "UG-2026-00123".
 *
 * It is derived from data every booking request already has (its database id
 * and the year it came in), so no extra column or migration is needed and the
 * same number can be computed anywhere: API, mails, admin list.
 */
const PREFIX = "UG";

function berlinYear(date) {
  const value = date instanceof Date ? date : new Date(date ?? Date.now());
  if (Number.isNaN(+value)) return new Date().getFullYear();
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric" }).format(value));
}

export function bookingNumber({ id, createdAt } = {}) {
  const n = Number(id);
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return `${PREFIX}-${berlinYear(createdAt)}-${String(n).padStart(5, "0")}`;
}

/**
 * Reads a booking number typed by a person ("UG-2026-00123", "ug 2026 123",
 * "UG202600123" …) and returns the request id, or null if it is not one.
 */
export function parseBookingNumber(value) {
  const match = String(value ?? "").trim().match(/^ug[\s-]*(\d{4})[\s-]*(\d{1,9})$/i);
  if (!match) return null;
  const id = Number(match[2]);
  return Number.isSafeInteger(id) && id > 0 ? { year: Number(match[1]), id } : null;
}
