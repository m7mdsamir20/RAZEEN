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

/** Below this a description says too little to stand alone in a result. */
const SHORT_DESCRIPTION = 90;
const META_DESCRIPTION_MAX = 160;

/**
 * Title for search results.
 *
 * People search by place ("shops for rent in Qatif"), and publishers often
 * leave it out of the title, so it is added when missing. English readers get
 * a generated title rather than Arabic text when there is no translation.
 */
export function listingMetaTitle(
  listing: {
    title: string;
    titleEn: string | null;
    city: string;
    district: string;
    districtEn: string | null;
  },
  locale: string,
  { generated, place }: { generated: string; place: string }
): string {
  if (locale === "en" && !listing.titleEn) return generated;

  const title = listingTitle(listing, locale);
  const city = cityLabelForName(listing.city, locale);
  if (title.includes(city)) return title;
  if (title.includes(listingDistrict(listing, locale))) {
    return locale === "ar" ? `${title}، ${city}` : `${title}, ${city}`;
  }
  return locale === "ar" ? `${title} في ${place}` : `${title} in ${place}`;
}

/** Description for search results, led by the key facts when the copy is thin. */
export function listingMetaDescription(
  listing: { description: string; descriptionEn: string | null },
  locale: string,
  summary: string
): string {
  if (locale === "en" && !listing.descriptionEn) return summary;

  const text = listingDescription(listing, locale).replace(/\s+/g, " ").trim();
  const full = text.length < SHORT_DESCRIPTION ? `${summary} ${text}` : text;
  return full.length > META_DESCRIPTION_MAX
    ? `${full.slice(0, META_DESCRIPTION_MAX - 1).trimEnd()}…`
    : full;
}
