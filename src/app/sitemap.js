import prisma from "@/lib/db";
import { activities } from "@/lib/activities";
import { inspirationArticles } from "@/lib/inspiration";
import { regions } from "@/lib/regions";

/**
 * sitemap.xml: tells search engines every public page, so new
 * accommodations, regions and articles are found quickly.
 * Only reads the list of property slugs; nothing is written.
 */

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.urlaub-gosch.de"
)
  .trim()
  .replace(/\/+$/, "");

export const revalidate = 3600;

const STATIC_PAGES = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/angebote", priority: 0.9, changeFrequency: "daily" },
  { path: "/ueber-uns", priority: 0.8, changeFrequency: "monthly" },
  { path: "/aktivitaeten", priority: 0.7, changeFrequency: "weekly" },
  { path: "/inspiration", priority: 0.6, changeFrequency: "weekly" },
  { path: "/gaestebuch", priority: 0.6, changeFrequency: "monthly" },
  { path: "/kontakt", priority: 0.6, changeFrequency: "yearly" },
  { path: "/agb", priority: 0.2, changeFrequency: "yearly" },
  { path: "/impressum", priority: 0.2, changeFrequency: "yearly" },
  { path: "/datenschutz", priority: 0.2, changeFrequency: "yearly" },
];

async function loadProperties() {
  try {
    return await prisma.property.findMany({
      select: { slug: true, updatedAt: true },
    });
  } catch {
    // Without the database the rest of the sitemap is still useful.
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();
  const entry = (path, extra = {}) => ({ url: `${SITE_URL}${path}`, lastModified: now, ...extra });

  const properties = await loadProperties();

  return [
    ...STATIC_PAGES.map(({ path, ...rest }) => entry(path, rest)),
    ...properties
      .filter((property) => property.slug)
      .map((property) =>
        entry(`/unterkuenfte/${encodeURIComponent(property.slug)}`, {
          lastModified: property.updatedAt || now,
          changeFrequency: "weekly",
          priority: 0.9,
        })
      ),
    ...regions.map((region) =>
      entry(`/regionen/${region.slug}`, { changeFrequency: "monthly", priority: 0.7 })
    ),
    ...inspirationArticles
      .filter((article) => article.slug)
      .map((article) => entry(`/inspiration/${article.slug}`, { changeFrequency: "monthly", priority: 0.5 })),
    ...activities
      .filter((activity) => activity.slug)
      .map((activity) =>
        entry(`/aktivitaeten/${activity.slug}`, { changeFrequency: "monthly", priority: 0.4 })
      ),
  ];
}
