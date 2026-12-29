import { cityLabelForName } from "@/lib/saudi-locations";

/**
 * Listing text in the reader's language.
 *
 * Arabic is always present; the English copy is optional, so English readers
 * get the Arabic original wherever the publisher left a field blank.
 */

export function listingTitle(
  listing: { title: string; titleEn: string | null },
  locale: string
): string {
  return (locale === "en" && listing.titleEn) || listing.title;
}

export function listingDescription(
  listing: { description: string; descriptionEn: string | null },
  locale: string
): string {
  return (locale === "en" && listing.descriptionEn) || listing.description;
}

export function listingDistrict(
  listing: { district: string; districtEn: string | null },
  locale: string
): string {
  return (locale === "en" && listing.districtEn) || listing.district;
}

/** "District, City" with the separator the language uses. */
export function listingPlace(
  listing: { district: string; districtEn: string | null; city: string },
  locale: string
): string {
  const separator = locale === "ar" ? "، " : ", ";
  return [
    listingDistrict(listing, locale),
    cityLabelForName(listing.city, locale),
  ].join(separator);
}
