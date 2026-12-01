import { createHash } from "node:crypto";
import { checkInquiryRequest, readInquiryJson } from "@/lib/public-inquiry";
import { sendConfirmationMail, sendInquiryMail } from "@/lib/mailjet-mail";
import prisma from "@/lib/db";
import { ticketNumber } from "@/lib/booking-number";

// Mailjet has no idempotency keys. A repeated submit of the same form
// (double click, retry after a network error) is answered from this short,
// per-instance memory instead of sending a second mail. Only hashes are kept.
const SENT_TTL_MS = 24 * 60 * 60 * 1000;
const recentlySent = new Map();
// Stored contact requests are deleted automatically after 12 months (data
// minimisation, see Datenschutzerklärung). Only rows written by this form are
// touched: they are recognised by the "ka:" prefix of their deduplication key.
const KEY_PREFIX = "ka:";
const RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * Saves the request in the existing ContactRequest table (no schema change) so
 * it gets a running number for the ticket "KA-00012-0112". A repeated submit of
 * the same form returns the same row. Never fails the request: without the
 * database the mail is still sent, just without a ticket number.
 */
async function storeContactRequest(key, data, storedMessage) {
  try {
    const row = await prisma.contactRequest.upsert({
      where: { deduplicationKey: KEY_PREFIX + key },
      create: {
        deduplicationKey: KEY_PREFIX + key,
        guestName: data.name,
        guestEmail: data.email.toLowerCase(),
        phone: data.phone || null,
        subject: data.customSubject || null,
        message: storedMessage,
        isLandlordProspect: data.isLandlordProspect === true,
      },
      update: {},
      select: { id: true, createdAt: true },
    });
    prisma.contactRequest
      .deleteMany({ where: { deduplicationKey: { startsWith: KEY_PREFIX }, createdAt: { lt: new Date(Date.now() - RETENTION_MS) } } })
      .catch(() => console.error("Contact retention cleanup failed"));
    return ticketNumber({ kind: "KA", id: row.id, createdAt: row.createdAt });
  } catch {
    console.error("Contact request could not be stored; mail is sent without ticket number.");
    return null;
  }
}

function alreadySent(key, now = Date.now()) {
  for (const [k, at] of recentlySent) if (now - at > SENT_TTL_MS) recentlySent.delete(k);
  return recentlySent.has(key);
}
function rememberSent(key, now = Date.now()) {
  if (recentlySent.size >= 5000) recentlySent.delete(recentlySent.keys().next().value);
  recentlySent.set(key, now);
}

// What the guest is contacting us about. Booking and information requests are
// made on each property page (/api/booking-request), not here. Each topic only
// asks for (and only accepts) the details needed for it.
const TOPICS = {
  allgemein: "Allgemeine Frage",
  aufenthalt: "Bestehende Buchung",
  vermieten: "Unterkunft vermieten",
};
const LANDLORD_TYPES = { ferienwohnung: "Ferienwohnung", ferienhaus: "Ferienhaus", mehrere: "Mehrere Unterkünfte" };

function readTopicDetails(data) {
  const topic = Object.hasOwn(TOPICS, data.topic) ? data.topic : "allgemein";
  const fail = (field, label) => ({ error: `Bitte prüfen Sie das Feld „${label}“.`, field });
  const line = (field, label, max) => {
    const value = data[field] ?? "";
    if (typeof value !== "string" || /[\r\n\0]/.test(value) || value.trim().length > max) throw fail(field, label);
    return value.trim();
  };
  try {
    const preference = data.contactPreference === "phone" ? "Telefon (Rückruf)" : "E-Mail";
    if (data.contactPreference === "phone" && !data.phone) {
      return { error: "Für einen Rückruf benötigen wir Ihre Telefonnummer.", field: "phone" };
    }
    const sections = [];

    if (topic === "aufenthalt") {
      sections.push({ title: "Buchung", rows: [
        ["Buchungsnr.", line("bookingRef", "Buchungsnummer", 100)],
        ["Unterkunft", line("bookingProperty", "Unterkunft", 200)],
      ] });
    }

    if (topic === "vermieten") {
      sections.push({ title: "Unterkunft zur Vermietung", rows: [
        ["Ort", line("landlordLocation", "Ort der Unterkunft", 150)],
        ["Art", LANDLORD_TYPES[data.landlordType] || null],
      ] });
    }

    return { topic, preference, sections };
  } catch (error) {
    if (error && error.field) return error;
    throw error;
  }
}

export async function POST(req) {
  const rejected = checkInquiryRequest(req);
  if (rejected) return Response.json({ error: "Anfrage nicht möglich. Bitte versuchen Sie es später erneut." }, { status: rejected });
  let data;
  try { data = await readInquiryJson(req); }
  catch (error) { return Response.json({ error: "Ungültige oder zu große Anfrage." }, { status: error.message === "BODY_TOO_LARGE" ? 413 : 400 }); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
  for (const [field, label, max, required] of [["name","Name",200,true],["email","E-Mail-Adresse",254,true],["phone","Telefonnummer",50,false],["customSubject","Betreff",150,false],["message","Nachricht",5000,true]]) {
    const value = data[field] ?? "";
    if (typeof value !== "string" || (field !== "message" && /[\r\n\0]/.test(value))) return Response.json({ error: `Bitte prüfen Sie das Feld „${label}“.`, field, code: "INVALID_FIELD" }, { status: 400 });
    data[field] = value.trim();
    if (data[field].length > max) return Response.json({ error: `Das Feld „${label}“ darf höchstens ${max} Zeichen enthalten.`, field, code: "FIELD_TOO_LONG" }, { status: 400 });
    if (required && !data[field]) return Response.json({ error: `Bitte füllen Sie das Feld „${label}“ aus.`, field, code: "REQUIRED_FIELD" }, { status: 400 });
  }
  if (data.website) return Response.json({ error: "Der automatische Spam-Schutz hat die Anfrage abgelehnt. Bitte laden Sie die Seite neu und geben Sie Ihre Angaben ohne automatisches Ausfüllen ein.", code: "SPAM_CHECK_FAILED" }, { status: 400 });
  if (data.privacyAccepted !== true) return Response.json({ error: "Bitte bestätigen Sie den Datenschutzhinweis unter Ihrer Nachricht.", field: "privacyAccepted", code: "PRIVACY_REQUIRED" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return Response.json({ error: "Bitte geben Sie eine vollständige E-Mail-Adresse ein, zum Beispiel name@beispiel.de.", field: "email", code: "INVALID_EMAIL" }, { status: 400 });
  if (typeof data.submissionId !== "string" || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(data.submissionId)) return Response.json({ error: "Das Formular konnte nicht zugeordnet werden. Bitte laden Sie die Seite neu und versuchen Sie es erneut.", code: "INVALID_SUBMISSION" }, { status: 400 });
  const details = readTopicDetails(data);
  if (details.error) return Response.json({ error: details.error, field: details.field, code: "INVALID_FIELD" }, { status: 400 });
  const landlord = data.isLandlordProspect === true || details.topic === "vermieten";
  data.isLandlordProspect = landlord;
  const type = landlord ? "Vermieter-Interessent" : "Kontaktanfrage";
  const detailText = details.sections.flatMap(({ title, rows }) => {
    const visible = rows.filter(([, value]) => value);
    return visible.length ? ["", `${title}:`, ...visible.map(([label, value]) => `${label}: ${value}`)] : [];
  }).join("\n");
  const text = `${type}\n\nAnliegen: ${TOPICS[details.topic]}\nName: ${data.name.trim()}\nE-Mail: ${data.email.trim()}\nTelefon: ${data.phone || "-"}\nRückmeldung per: ${details.preference}\nBetreff: ${data.customSubject || "-"}${detailText}\n\n${data.message.trim()}`;
  const sentKey = createHash("sha256").update(`${data.submissionId.toLowerCase()}\n${text}`).digest("hex");
  const storedMessage = `Anliegen: ${TOPICS[details.topic]}
Rückmeldung per: ${details.preference}${detailText}

Nachricht:
${data.message.trim()}`;
  const ticket = await storeContactRequest(sentKey, data, storedMessage);
  if (alreadySent(sentKey)) return Response.json({ ok: true, ticketNumber: ticket });
  try {
    // Neutral subject: no guest name or guest subject (kept in provider statistics).
    const layout = {
      heading: landlord ? "Neuer Vermieter-Interessent" : "Neue Kontaktanfrage",
      badge: "Kontaktformular",
      sections: [{ title: "Absender", rows: [
        ["Ticketnr.", ticket],
        ["Name", data.name.trim()],
        ["E-Mail", data.email.trim(), `mailto:${data.email.trim()}`],
        ["Telefon", data.phone, data.phone ? `tel:${data.phone.replace(/[^\d+]/g, "")}` : null],
        ["Rückmeldung per", details.preference],
        ["Anliegen", TOPICS[details.topic]],
        ["Betreff", data.customSubject],
      ] }, ...details.sections],
      message: data.message.trim(),
      action: { label: "Antworten", href: `mailto:${data.email.trim()}` },
    };
    await sendInquiryMail({ kind: "contact", subject: `${type}${ticket ? ` ${ticket}` : ""} über die Website`, text: ticket ? `Ticketnummer: ${ticket}
${text}` : text, replyTo: data.email.trim(), reference: `contact-${data.submissionId.toLowerCase()}`, layout });
    rememberSent(sentKey);
  } catch (error) {
    // Only our fixed MAIL_* codes, never provider text or form content.
    console.error("Contact mail failed:", /^[A-Z0-9_]+$/.test(error?.message || "") ? error.message : "MAIL_SEND_FAILED");
    return Response.json({ error: "Ihre Nachricht konnte gerade nicht versendet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns telefonisch." }, { status: 503 });
  }
  // Automatic confirmation of receipt (fixed texts only); never fails the request.
  try {
    await sendConfirmationMail({ to: data.email.trim(), kind: "contact", landlord, ticketNumber: ticket, reference: `contact-${data.submissionId.toLowerCase()}` });
  } catch (error) {
    console.error("Contact confirmation failed:", /^[A-Z0-9_]+$/.test(error?.message || "") ? error.message : "MAIL_SEND_FAILED");
  }
  return Response.json({ ok: true, ticketNumber: ticket });
}
