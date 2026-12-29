/**
 * Rent period labels.
 *
 * Kept out of any `"use client"` module, like facadeLabelKey, because server
 * components call it directly.
 */

/** The suffix after a price: "/ month". */
export function rentPeriodLabelKey(rentPeriod: string): string {
  return rentPeriod === "MONTHLY" ? "property.perMonth" : "property.perYear";
}
