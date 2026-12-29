/**
 * Single source of truth for the company's public details.
 *
 * Everything that renders contact information — footer, contact page,
 * JSON-LD — reads from here, so changing a value here updates the whole site.
 *
 * Only confirmed details belong here: the JSON-LD hands them to Google as
 * facts about the company, so no street, map point or social account is
 * listed until there is a real one.
 */

/**
 * Canonical origin, used for absolute URLs in metadata and the sitemap.
 *
 * Read at build time, so it has to be set before `next build` runs — setting
 * it only at runtime leaves the placeholder baked into the pages.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export const CONTACT = {
  email: "info@razeemre.com",
  phone: "+966540905350",
  /** Same number, formatted for display. */
  phoneDisplay: "+966 54 090 5350",
  whatsapp: "+966540905350",
  regionAr: "المنطقة الشرقية",
  regionEn: "Eastern Province",
  countryAr: "المملكة العربية السعودية",
  countryEn: "Saudi Arabia",
  workingHoursAr: "الأحد – الخميس، 9 صباحاً – 6 مساءً",
  workingHoursEn: "Sunday – Thursday, 9am – 6pm",
} as const;

/** Founding year, shown in the footer copyright and the About page. */
export const FOUNDED_YEAR = 2020;

/** Region and country as one display line. */
export function fullAddress(locale: string): string {
  const separator = locale === "ar" ? "، " : ", ";
  return [localizedRegion(locale), localizedCountry(locale)].join(separator);
}

export function localizedRegion(locale: string): string {
  return locale === "ar" ? CONTACT.regionAr : CONTACT.regionEn;
}

export function localizedCountry(locale: string): string {
  return locale === "ar" ? CONTACT.countryAr : CONTACT.countryEn;
}

export function localizedHours(locale: string): string {
  return locale === "ar" ? CONTACT.workingHoursAr : CONTACT.workingHoursEn;
}
