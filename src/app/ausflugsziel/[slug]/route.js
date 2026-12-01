import { activities } from "@/lib/activities";

/**
 * Old Drupal addresses /ausflugsziel/<name> (still in search results).
 * The new activity pages use the same names, but written without umlauts
 * ("glücksburg" -> "gluecksburg"). Known names go to their new page,
 * everything else to the activity overview. Permanent redirect (308).
 */

const SLUGS = new Set(activities.map((a) => a.slug).filter(Boolean));

function toNewSlug(value) {
  let text = String(value || "");
  try {
    text = decodeURIComponent(text);
  } catch {
    // keep as is
  }
  return text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findSlug(oldSlug) {
  const slug = toNewSlug(oldSlug);
  if (!slug) return null;
  if (SLUGS.has(slug)) return slug;
  // e.g. "artefact-powerpark" -> "artefact-powerpark-gluecksburg"
  const matches = [...SLUGS].filter((s) => s.startsWith(`${slug}-`) || slug.startsWith(`${s}-`));
  return matches.length === 1 ? matches[0] : null;
}

export async function GET(request, { params }) {
  const slug = findSlug((await params).slug);
  const target = slug ? `/aktivitaeten/${slug}` : "/aktivitaeten";
  return Response.redirect(new URL(target, request.url), 308);
}
