import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

/** The same path in every locale, for hreflang. */
export function languageAlternates(path: string): Record<string, string> {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`])
  );
}

/**
 * Metadata for a public page.
 *
 * The canonical has to be set by each page: one declared in the layout is
 * inherited by every route below it, which tells Google they are all copies
 * of the home page.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  siteName,
}: {
  locale: string;
  /** Path after the locale; empty for the home page. */
  path: string;
  title: string;
  description: string;
  siteName: string;
}): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;

  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      locale: locale === "ar" ? "ar_SA" : "en_US",
      images: [{ url: "/logo.png", alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo.png"],
    },
  };
}
