import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { routing } from "@/i18n/routing";
import { languageAlternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/** Public routes that exist in both locales. */
const STATIC_PATHS = [
  { path: "", priority: 1, changeFrequency: "daily" as const },
  { path: "/properties", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/map", priority: 0.8, changeFrequency: "daily" as const },
  { path: "/requests", priority: 0.7, changeFrequency: "daily" as const },
  { path: "/marketing", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/management", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
];

/**
 * Generated per request rather than at build time.
 *
 * Two reasons: new listings appear in the sitemap without a redeploy, and the
 * build no longer needs a reachable database — which matters when the site is
 * built on a host that provisions the database separately.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const { path, priority, changeFrequency } of STATIC_PATHS) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        changeFrequency,
        priority,
        alternates: { languages: languageAlternates(path) },
      });
    }
  }

  // Approved listings only — pending and rejected ones are not public.
  // A database that is briefly unreachable costs the listing URLs, not the
  // whole sitemap: the static routes are still worth serving.
  let properties: { id: string; updatedAt: Date; images: { url: string }[] }[] =
    [];

  try {
    properties = await prisma.property.findMany({
      where: { status: "APPROVED", dealStatus: null },
      select: {
        id: true,
        updatedAt: true,
        images: { select: { url: true }, orderBy: { order: "asc" } },
      },
      orderBy: { updatedAt: "desc" },
      take: 5000,
    });
  } catch (error) {
    console.error("sitemap: could not load properties:", error);
  }

  for (const property of properties) {
    const path = `/properties/${property.id}`;
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: property.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        images: property.images.map((image) => `${SITE_URL}${image.url}`),
        alternates: { languages: languageAlternates(path) },
      });
    }
  }

  return entries;
}
